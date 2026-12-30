/** 여러 파일 내보내기: ZIP의 모양, 이름, 해시 목록, 읽지 못한 파일, 그만두기 */
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { crc32 } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import type { DiskQueryRow } from '@/types/worker/analysis.worker.types';
import {
  exportFiles,
  MEMORY_LIMIT,
  openSink,
  type ExportJob,
} from '@/utils/diskExport';
import { zipNames, ZipWriter } from '@/utils/zip';
import { readDiskFile } from '@/utils/diskImage';

const bytesOf = async (parts: (Blob | Uint8Array)[]) =>
  new Uint8Array(await new Blob(parts as BlobPart[]).arrayBuffer());
const row = (path: string, more: object = {}): DiskQueryRow => ({
  partition: 2,
  entry: {
    name: path.split('/').pop()!,
    path,
    dir: false,
    size: path.length,
    ...more,
  },
});

/** 내용이 경로와 같은 가짜 파일들을 내보냄 */
async function run(rows: DiskQueryRow[], more: Partial<ExportJob> = {}) {
  const parts: (Blob | Uint8Array)[] = [];
  const sum = await exportFiles({
    rows: (async function* () {
      yield* rows;
    })(),
    read: async ({ entry }) => new File([entry.path], entry.name),
    hash: async (file) => {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const hash = (name: string) =>
        createHash(name).update(bytes).digest('hex');
      return {
        md5: hash('md5'),
        sha256: hash('sha256'),
        crc32: crc32(bytes).toString(16),
      };
    },
    write: async (part) => void parts.push(part),
    onProgress: () => undefined,
    active: () => true,
    describe: (i) => `${i.row.entry.path}|${i.name}|${i.problem}\n`,
    documents: (lines) => [{ name: 'manifest.csv', parts: lines }],
    ...more,
  });
  return { sum, bytes: await bytesOf(parts) };
}

describe('zipNames', () => {
  it('다른 폴더에 풀리거나 윈도우에서 풀 수 없는 이름을 바꿈', () => {
    const name = zipNames();
    expect(
      [
        '/Users/kim/a.txt',
        '/../..\\x/./b',
        '/a.txt:Zone.Identifier',
        '/dir. /f. ',
        '/CON/nul.txt/COM¹.txt/NUL .txt/console',
        '/a\nb',
        '/한글.txt',
      ].map(name)
    ).toEqual([
      'Users/kim/a.txt',
      '__/.._x/_/b',
      'a.txt_Zone.Identifier',
      'dir__/f__',
      '_CON/_nul.txt/_COM¹.txt/_NUL .txt/console',
      'a_b',
      '한글.txt',
    ]);
  });

  it('풀었을 때 겹치는 이름에 번호 (대소문자·자모만 달라도, 폴더와 파일도)', () => {
    const name = zipNames();
    expect(
      ['a/b.txt', 'a/B.txt', 'x_', 'x./in', 'x./in2', 'X_/other'].map(name)
    ).toEqual([
      'a/b.txt',
      'a/B (2).txt',
      'x_',
      'x_ (2)/in',
      'x_ (2)/in2',
      'X_ (3)/other',
    ]);
    expect(name('가'.normalize('NFC'))).toBe('가');
    expect(name('가'.normalize('NFD'))).toMatch(/ \(2\)$/);
  });
});

it('아주 긴 경로는 ZIP에 담을 수 있는 짧은 이름으로 (같은 폴더의 파일은 같은 곳에)', () => {
  const name = zipNames();
  const deep = `p${`/${'가'.repeat(250)}`.repeat(100)}`;
  const [a, b, c] = ['/a.txt', '/b.txt', '/c/a.txt'].map((n) => name(deep + n));
  for (const n of [a, b, c]) expect(Buffer.byteLength(n)).toBeLessThan(65_535);
  expect(a.replace(/a.txt$/, 'b.txt')).toBe(b);
  expect(new Set([a, b, c]).size).toBe(3);
});

describe('exportFiles', () => {
  it('표준 도구로 풀리고, 해시 목록이 내용과 맞음', async () => {
    const { sum, bytes } = await run([
      row('/Users/한글.txt', { size: 17 }),
      row('/Users', { dir: true }),
      row('/a.txt', { modified: Date.UTC(2015, 2, 24, 1, 2, 4) }),
      row('/a.txt'), // 같은 파일을 두 번 골라도 한 번
      row('/A.TXT'),
    ]);
    expect(sum).toEqual({ saved: 3, failed: 0, bytes: 17 + 6 + 6 });
    const dir = mkdtempSync(join(tmpdir(), 'ice-zip-'));
    try {
      writeFileSync(join(dir, 'x.zip'), bytes);
      const out = execFileSync(
        'python3',
        [
          '-I',
          '-c',
          `import zipfile,hashlib,json,sys
z=zipfile.ZipFile(sys.argv[1]); assert z.testzip() is None
sums=dict(reversed(l.split('  ',1)) for l in z.read('SHA256SUMS').decode().splitlines())
assert all(hashlib.sha256(z.read(n)).hexdigest()==h for n,h in sums.items())
print(json.dumps({'names':z.namelist(),'sums':len(sums),'manifest':z.read('manifest.csv').decode()}))`,
          join(dir, 'x.zip'),
        ],
        { encoding: 'utf8' }
      );
      const { names, sums, manifest } = JSON.parse(out);
      expect(names).toEqual([
        'partition-2/Users/한글.txt',
        'partition-2/a.txt',
        'partition-2/A (2).TXT',
        'manifest.csv',
        'SHA256SUMS',
      ]);
      expect(sums).toBe(3);
      expect(manifest.split('\n')).toHaveLength(4);
      expect(readFileSync(join(dir, 'x.zip'))).toHaveLength(bytes.length);
    } finally {
      rmSync(dir, { recursive: true });
    }
  });

  it('읽지 못한 파일은 빼고 이유를 남김 (크기가 다르게 읽혀도)', async () => {
    const problems: string[] = [];
    const { sum } = await run(
      [
        row('/ok'),
        row('/bad'),
        row('/big'),
        row('/short'),
        row('/$BadClus:$Bad', { hole: true }),
      ],
      {
        read: async ({ entry }) => {
          if (entry.path === '/bad') throw new Error('DISK_READ_FAILED');
          if (entry.path === '/big') throw new Error('DISK_FILE_TOO_LARGE');
          return new File(entry.path === '/short' ? ['x'] : [entry.path], 'f');
        },
        describe: (i) => {
          problems.push(`${i.name ?? '-'} ${i.problem ?? ''}`);
          return '';
        },
      }
    );
    // 빈 스트림(hole)은 목록에 적되 빠진 것으로 세지 않음
    expect(sum).toMatchObject({ saved: 1, failed: 3 });
    expect(problems).toEqual([
      'partition-2/ok ',
      '- exportUnreadable',
      '- exportTooLarge',
      '- exportUnreadable',
      '- exportEmpty',
    ]);
  });

  it('해시 워커의 문제는 파일 탓으로 적지 않고 그만둠, 잘린 파일은 이유를 남김', async () => {
    await expect(
      run([row('/a')], {
        hash: () => Promise.reject(new Error('WORKER_ERROR: 404')),
      })
    ).rejects.toThrow('WORKER_ERROR');
    const problems: unknown[] = [];
    const { sum } = await run([row('/cut'), row('/gone')], {
      read: async ({ entry }) => {
        if (entry.path === '/cut') throw new Error('DISK_FILE_TRUNCATED');
        return new File([entry.path], 'f');
      },
      hash: async (file) => {
        if (file.name === 'f') throw new Error('HASH_ERROR');
        return { md5: '', sha256: '', crc32: '0' };
      },
      describe: (i) => (problems.push(i.problem), ''),
    });
    expect(sum).toMatchObject({ saved: 0, failed: 2 });
    expect(problems).toEqual(['exportTruncated', 'exportUnreadable']);
  });

  it('그만두면 null, 쓰지 못하면 예외', async () => {
    let left = 1;
    const stopped = await run([row('/a'), row('/b'), row('/c')], {
      active: () => left-- > 0,
    });
    expect(stopped.sum).toBeNull();
    await expect(
      run([row('/a')], {
        write: async () => {
          throw new Error('disk full');
        },
      })
    ).rejects.toThrow('disk full');
  });
});

describe('ZipWriter', () => {
  it('4GB를 넘는 파일과 위치는 ZIP64로', async () => {
    // 크기만 큰 척하는 내용
    class Huge extends Blob {
      override get size() {
        return 5_000_000_000;
      }
    }
    const parts: (Blob | Uint8Array)[] = [];
    const zip = new ZipWriter(async (p) => void parts.push(p));
    await zip.add('big', new Huge(), 1);
    await zip.add('after', new Blob(['x']), 2);
    await zip.finish();
    const heads = parts.filter((p): p is Uint8Array => !(p instanceof Blob));
    const view = (b: Uint8Array) => new DataView(b.buffer);
    expect(view(heads[0]).getUint32(18, true)).toBe(0xffffffff);
    expect(view(heads[0]).getBigUint64(30 + 3 + 4, true)).toBe(5_000_000_000n);
    // ZIP64 끝 표시와 그 위치
    const end64 = heads.at(-2)!;
    expect(view(end64).getUint32(0, true)).toBe(0x06064b50);
    expect(Number(view(end64).getBigUint64(48, true))).toBeGreaterThan(5e9);
    expect(view(heads.at(-1)!).getUint32(16, true)).toBe(0xffffffff);
  });
});

describe('openSink', () => {
  it('바로 쓸 수 없는 브라우저: 메모리에 있는 내용은 한도까지만', async () => {
    (globalThis as { window?: unknown }).window = {};
    try {
      let saved: Blob | undefined;
      const sink = (await openSink('x.zip', (b) => (saved = b)))!;
      await sink.write(new Uint8Array([1, 2]));
      // 엔진이 풀어 준 내용으로 만든 파일은 메모리를 씀
      const entry = { name: 'a', path: '/a', dir: false, size: 3 };
      const file = async (extents: object[] | null) => {
        const made = await readDiskFile(
          {
            execute: async (type: string) => ({
              data:
                type === 'DISK_EXTENTS'
                  ? { size: 3, extents, missing: 0 }
                  : new Uint8Array(3),
            }),
          } as never,
          new File(['abc'], 'disk.img'),
          { session: 1, format: 'raw' },
          1,
          entry
        );
        Object.defineProperty(made, 'size', { value: MEMORY_LIMIT + 1 });
        return made;
      };
      await sink.write(await file([{ offset: 0, length: 3 }]));
      await expect(sink.write(await file(null))).rejects.toThrow(
        'EXPORT_TOO_LARGE'
      );
      await sink.close();
      expect(saved).toBeInstanceOf(Blob);
    } finally {
      delete (globalThis as { window?: unknown }).window;
    }
  });
});
