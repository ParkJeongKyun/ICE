/** 디스크 엔진(The Sleuth Kit + libewf + wimlib)과 그 위의 규칙 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { vi, beforeAll, describe, expect, it } from 'vitest';
import { WASM_MANIFEST } from '@/constants/wasm';
import { mismatched } from '@/workers/disk/content';
import { Engine, type DiskSource } from '@/workers/disk/engine';
import { EWF_MISSING } from '@/workers/disk/ewf';
import { DiskSessions, NoSession } from '@/workers/disk/sessions';
import { overlapping, type Item } from '@/workers/disk/volume';
import { Wof } from '@/workers/disk/wof';
import { at, emptyExfat, entry, formattedExfat } from '../fixtures/exfat';

// 엔진을 띄우므로 컴퓨터가 바쁘면 오래 걸릴 수 있음
vi.setConfig({ testTimeout: 30_000 });

const root = join(__dirname, '../..');
const fixture = (name: string) =>
  readFileSync(join(root, 'tests/fixtures', name));
const source = (name: string, bytes: Uint8Array): DiskSource => ({
  name,
  size: bytes.length,
  read(offset, target) {
    const part = bytes.subarray(offset, offset + target.length);
    target.set(part);
    return part.length;
  },
});
const hash = (kind: string, b: Uint8Array) =>
  createHash(kind).update(b).digest('hex');

let engine: Engine;
let disks: DiskSessions;
beforeAll(async () => {
  const wasm = join(root, 'public', WASM_MANIFEST.disk);
  engine = await Engine.load(
    createRequire(import.meta.url)(wasm.replace(/wasm$/, 'js')),
    { wasmBinary: readFileSync(wasm) }
  );
  disks = new DiskSessions(engine);
});

const open = (...names: string[]) =>
  disks.open(names.map((name) => source(name, fixture(name))));

/** 모든 항목 */
function all(session: number, check = false) {
  const out = [];
  for (let restart = true, done = false; !done; restart = false) {
    const step = disks.scan(session, restart, 5000, 1000, check);
    out.push(...step.folders.flatMap((f) => f.entries));
    done = step.done;
  }
  return out;
}

describe('이미지', () => {
  it('MBR 디스크와 그것을 나눈 E01은 파티션도 내용도 같음', () => {
    const raw = open('disk.img');
    const ewf = open('split.E01', 'split.E02');
    expect(raw.partitions).toEqual(ewf.partitions);
    expect(raw).toMatchObject({ table: 'mbr', format: 'raw' });
    expect(raw.partitions[0]).toMatchObject({
      index: 1,
      type: '0x01',
      fs: 'fat12',
      label: 'ICETEST',
    });
    expect(ewf.format).toBe('ewf');
    const whole = new Uint8Array(ewf.size);
    disks.raw(ewf.session, 0, whole);
    expect(hash('md5', whole)).toBe(ewf.info!.MD5);
    expect(hash('md5', whole)).toBe(hash('md5', fixture('disk.img')));
    expect(all(raw.session)).toEqual(all(ewf.session));
  });

  it('조각의 순서가 뒤바뀌어도 열고, 빠졌으면 어느 것이든 알림', () => {
    expect(open('split.E02', 'split.E01').format).toBe('ewf');
    expect(() => open('split.E01')).toThrow(EWF_MISSING);
    expect(() => open('split.E02')).toThrow(EWF_MISSING);
  });

  it('읽지 못하면 빈 폴더로 보이지 않고 오류, 닫은 번호는 다시 열게', () => {
    const file = source('disk.img', fixture('disk.img'));
    let broken = false;
    const { read } = file;
    file.read = (offset, target) => {
      if (broken) throw new Error('unplugged');
      return read(offset, target);
    };
    const { session } = disks.open([file]);
    broken = true;
    // (작은 읽기는 이미 읽어 둔 것에서 나올 수 있음)
    expect(() => disks.raw(session, 0, new Uint8Array(1 << 20))).toThrow(
      'could not be read'
    );
    broken = false;
    expect(disks.list(session, 1, '/').entries.length).toBeGreaterThan(0);
    disks.close(session);
    expect(() => disks.list(session, 1, '/')).toThrow(NoSession);
  });

  it('디스크 이미지가 아니면 열지 않음', () => {
    expect(() =>
      disks.open([source('a.bin', new Uint8Array(100_000).fill(7))])
    ).toThrow();
  });
});

describe('NTFS', () => {
  it('압축된 파일을 풀고, 이름마다의 시각과 숨은 스트림을 보여 줌', () => {
    const { session, partitions } = open('ntfs.E01');
    expect(partitions[0]).toMatchObject({ fs: 'ntfs', label: 'Test Volume' });
    const entries = all(session);
    const ones = entries.find((e) => e.name === 'ones.bin')!;
    expect(ones.nameTimes).toHaveLength(4);
    expect(disks.extents(session, 0, ones.path).extents).toBeNull();
    const bytes = disks.read(session, 0, ones.path, 0, ones.size);
    expect(bytes).toHaveLength(ones.size);
    expect(new Set(new TextDecoder().decode(bytes))).toEqual(new Set('ONES'));
    expect(entries.find((e) => e.path === '/$BadClus:$Bad')).toMatchObject({
      ads: true,
      hole: true,
    });
  });
});

/** 읽다가 문제가 생겼을 때: 없는 것을 있는 것처럼, 틀린 것을 맞는 것처럼 보이지 않게 */
describe('읽기 문제', () => {
  /** 뽑았다 꽂을 수 있는 파일 */
  const pluggable = (name: string, bytes: Uint8Array) => {
    const file = source(name, bytes);
    const { read } = file;
    const state = { file, gone: false };
    file.read = (offset, target) => {
      if (state.gone) throw new Error('unplugged');
      return read(offset, target);
    };
    return state;
  };
  const ntfs = () => {
    const { session, size } = open('ntfs.E01');
    const raw = new Uint8Array(size);
    disks.raw(session, 0, raw);
    return raw;
  };

  it.each(['raw', 'ewf'])(
    '%s: 뽑으면 오류, 다시 꽂으면 처음과 같음 (0으로 채운 것을 기억하지 않음)',
    (kind) => {
      const usb = pluggable(
        'a.E01',
        kind === 'ewf' ? fixture('ntfs.E01') : ntfs()
      );
      const { session } = disks.open([usb.file]);
      const read = () => {
        const b = disks.read(session, 0, '/ones.bin', 0, 3_000_000);
        return hash('md5', b);
      };
      usb.gone = true;
      expect(() => all(session)).toThrow('could not be read');
      expect(read).toThrow('could not be read');
      usb.gone = false;
      const fresh = open('ntfs.E01').session;
      expect(all(session)).toEqual(all(fresh));
      expect(read()).toBe(
        hash('md5', disks.read(fresh, 0, '/ones.bin', 0, 3_000_000))
      );
    }
  );

  it('손상된 E01: 그 조각에 든 파일은 오류, 폴더는 몇 번을 보아도 일부만 읽은 것으로', () => {
    const bytes = fixture('ntfs.E01');
    for (let i = 0; i < 16; i++) bytes[123066 + i] ^= 0xff;
    const { session, notes } = disks.open([source('a.E01', bytes)]);
    expect(notes).toContain('startCorrupt');
    expect(() => disks.read(session, 0, '/$UpCase', 0, 131_072)).toThrow(
      'damaged'
    );
    for (let i = 0; i < 2; i++)
      expect(disks.list(session, 0, '/').partial).toBe(true);
    const b = new Uint8Array(4 << 20);
    expect(disks.raw(session, 0, b).damaged).toBe(true);
  });

  it('잘린 NTFS: 남은 것은 보여 주고, 없는 파일은 0이 아니라 오류', () => {
    const whole = ntfs();
    const full = open('ntfs.E01').session;
    const ones = disks.extents(full, 0, '/$MFT').extents!;
    // 파일 표($MFT)의 끝에서 레코드 두 개만큼 없음
    const last = ones[ones.length - 1];
    const cut = whole.subarray(0, last.offset + last.length - 2048);
    const { session, notes, partitions } = disks.open([source('a.dd', cut)]);
    expect(notes).toEqual(['partitionCut']);
    expect(partitions[0].fs).toBe('ntfs');
    const names = disks.list(session, 0, '/').entries.map((e) => e.name);
    expect(names).toEqual(
      expect.arrayContaining(['ones.bin', '$MFT', '$Bitmap'])
    );
  });

  it('NTFS 맨 위 폴더의 색인이 망가지면 파일마다 적힌 상위 폴더로 찾고, 일부만 읽은 것으로', () => {
    const raw = ntfs();
    const { session } = disks.open([source('a.dd', raw)]);
    const [mft] = disks.extents(session, 0, '/$MFT').extents!;
    const record = raw.subarray(mft.offset + 5 * 1024, mft.offset + 6 * 1024);
    // $INDEX_ROOT(0x90)와 $INDEX_ALLOCATION(0xA0)의 종류를 없는 값으로
    for (let i = record[20]; i < 1000 && record[i] !== 0xff; ) {
      const size = record[i + 4] | (record[i + 5] << 8);
      if (record[i] === 0x90 || record[i] === 0xa0) record[i] = 0xf0;
      i += size;
    }
    const broken = disks.open([source('b.dd', raw)]).session;
    const { entries, partial } = disks.list(broken, 0, '/');
    expect(partial).toBe(true);
    expect(entries.map((e) => e.name)).toEqual(
      expect.arrayContaining(['ones.bin', 'just_a_file.txt'])
    );
  });

  it('exFAT: 쓰지 않은 끝부분은 0, 지워진 파일의 가운데가 덮였으면 덮어써짐', () => {
    const image = emptyExfat();
    image.set(
      Buffer.concat([
        entry('미리 잡음.dat', 20, 1024, { valid: 100 }),
        entry('지움.dat', 30, 1536, { gone: true }),
      ]),
      at(3) + 32
    );
    image.fill('x', at(20), at(22));
    for (const [i, c] of ['a', 'b', 'c'].entries())
      image.fill(c, at(30 + i), at(31 + i));
    const use = (cluster: number) =>
      (image[at(2) + ((cluster - 2) >> 3)] |= 1 << ((cluster - 2) & 7));
    [20, 21].forEach(use);
    const look = () => {
      const { session } = disks.open([source('a.img', image)]);
      const gone = all(session).find((e) => e.name === '지움.dat')!;
      const read = (path: string) =>
        Buffer.from(disks.read(session, 0, path, 0, 2000)).toString('latin1');
      return { gone, read };
    };
    let { gone, read } = look();
    expect(read('/미리 잡음.dat')).toBe('x'.repeat(100) + '\0'.repeat(924));
    const content = 'a'.repeat(512) + 'b'.repeat(512) + 'c'.repeat(512);
    expect(gone).toMatchObject({ deleted: true });
    expect(gone.overwritten ?? gone.assumed ?? gone.doubt).toBeUndefined();
    expect(read(gone.path)).toBe(content);
    use(31);
    ({ gone, read } = look());
    expect(gone.overwritten).toBe(true);
    expect(read(gone.path)).toBe(content); // 다른 자리의 내용을 섞지 않음
  });

  it('지워진 폴더 찾기를 다시 하다가 그만두거나 뽑아도 앞서 찾은 것은 남음', () => {
    const usb = pluggable(
      'a.img',
      formattedExfat(fixture('sample.jpg')).buffer
    );
    const { session } = disks.open([usb.file]);
    const orphans = () =>
      all(session).filter((e) => e.path.startsWith('/$OrphanFiles/')).length;
    while (!disks.lost(session, 0, !orphans(), 1000).done);
    expect(orphans()).toBe(4);
    disks.lost(session, 0, true, 0);
    expect(orphans()).toBe(4);
    usb.gone = true;
    expect(() =>
      disks.raw(session, 100_000, new Uint8Array(100_000))
    ).toThrow();
    usb.gone = false;
    expect(orphans()).toBe(4);
  });
});

describe('자리', () => {
  it('디스크의 자리가 어느 파일의 어디인지 (위치 목록과 같음)', () => {
    const { session } = open('disk.img');
    const photo = all(session).find((e) => e.name === 'IMG_0001.JPG')!;
    const { extents } = disks.extents(session, 1, photo.path);
    const step = disks.locate(session, [extents![0].offset + 5], true, 10_000);
    expect(step.spots).toEqual([{ partition: 1, use: 'used' }]);
    expect(step.owners.at(-1)).toMatchObject({
      offset: 5,
      entry: { path: photo.path },
    });
  });

  it('같은 자리를 쓴 다른 파일만 겹친 것으로', () => {
    expect(
      overlapping([
        [0, 10, 'a', 1],
        [5, 6, 'b', 2],
        [10, 20, 'c', 3],
        [12, 13, 'c2', 3],
      ])
    ).toEqual(new Set(['a', 'b']));
  });
});

/** WIM의 조각은 WOF와 같은 모양이고 원본의 SHA-1이 적혀 있음 (tests/fixtures/README) */
it.each([
  ['lzx.wim', 1],
  ['xpress.wim', 0],
])('WOF 압축 %s: 푼 내용의 해시가 원본과 같음', (name, algorithm) => {
  const f = fixture(name);
  const resource = (at: number) => ({
    size: Number(f.readBigUInt64LE(at) & 0xffffffffffffffn),
    offset: Number(f.readBigUInt64LE(at + 8)),
    original: Number(f.readBigUInt64LE(at + 16)),
  });
  const table = resource(0x30);
  let files = 0;
  for (let at = table.offset; at < table.offset + table.size; at += 50) {
    const { size, offset, original } = resource(at);
    const stub = Object.assign(Object.create(engine), {
      fill: (_: string, __: number[], from: number, target: Uint8Array) =>
        f.copy(
          target,
          0,
          offset + from,
          Math.min(offset + size, offset + from + target.length)
        ),
    }) as Engine;
    const item = {
      size: original,
      wof: { algorithm, attr: ['', 0, 0, size] },
    } as unknown as Item;
    const out = new Uint8Array(original);
    expect(new Wof(stub, item, []).read(0, out)).toBe(original);
    expect(hash('sha1', out)).toBe(f.toString('hex', at + 30, at + 50));
    files++;
  }
  expect(files).toBe(5);
});

it.each([
  ['a.txt', 'jpg', true],
  ['a.jpg', 'jpg', false],
  ['a.jpg', 'unknown', true],
  ['a.tmp', 'exe', false],
  ['a.xyz', 'zip', false],
  ['$IABC123.jpg', 'unknown', false],
  ['a.png0', 'png', false],
  ['SYSTEM.LOG1', 'registry', false],
])('확장자와 내용: %s에 %s이면 다름 %s', (name, content, expected) => {
  expect(mismatched(name, content)).toBe(expected);
});
