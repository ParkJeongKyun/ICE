/** ZIP 읽기 (src/workers/zip): 목록, 시각, 이름의 인코딩, 내용의 검증 */
import { describe, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { crc32 } from 'node:zlib';
import { ZipArchive } from '@/workers/zip/archive';
import { guessEncoding } from '@/workers/zip/names';
import { ZipSessions } from '@/workers/zip/sessions';
import {
  makeZip,
  ntfsTimes,
  unixTime,
  dosDate,
  type ZipItem,
} from '../fixtures/zip';

vi.spyOn(console, 'warn').mockImplementation(() => undefined);

const fileOf = (bytes: Buffer) => new File([new Uint8Array(bytes)], 'a.zip');
const open = (items: ZipItem[], around?: Parameters<typeof makeZip>[1]) =>
  ZipArchive.open(fileOf(makeZip(items, around)));
const names = (zip: ZipArchive, path = '/') =>
  zip.list(path).entries.map((e) => e.name);
const textOf = async (zip: ZipArchive, path: string) =>
  (await zip.content(path)).blob().text();
/** python으로 만든 CP949 바이트 등 (Node에는 그 인코딩으로 바꾸는 것이 없음) */
const hex = (s: string) => Buffer.from(s.replaceAll(' ', ''), 'hex');
/** '보고서/문서.txt'의 CP949 */
const KOREAN = hex('ba b8 b0 ed bc ad 2f b9 ae bc ad 2e 74 78 74');

describe('ZIP 목록', () => {
  it('폴더 항목이 없어도 경로대로 폴더를 만들고, 내용이 그대로 나옴', async () => {
    const big = Buffer.alloc(3_000_000, 'abcdefg');
    const zip = await open([
      { name: 'top.txt', data: 'top' },
      { name: 'a/b/deep.bin', data: big },
      { name: 'a/', method: 0, date: dosDate(2020, 1, 2) },
      { name: 'a/stored.txt', data: 'stored', method: 0 },
      { name: 'empty.txt', method: 0 },
    ]);
    expect(names(zip)).toEqual(['a', 'top.txt', 'empty.txt']);
    expect(names(zip, '/a')).toEqual(['b', 'stored.txt']);
    expect(zip.list('/').entries[0]).toMatchObject({
      dir: true,
      modified: Date.UTC(2020, 0, 2, 12, 34, 56),
      local: true,
    });
    const deep = await zip.extents('/a/b/deep.bin');
    expect(deep).toMatchObject({ size: big.length, extents: null });
    expect(deep.suspect).toBeUndefined();
    const md5 = (b: Buffer) => createHash('md5').update(b).digest('hex');
    expect(md5(Buffer.from(await deep.blob!.arrayBuffer()))).toBe(md5(big));
    // 압축하지 않은 것은 ZIP 파일의 그 자리로
    const stored = await zip.extents('/a/stored.txt');
    const [{ offset, length }] = stored.extents!;
    expect(await zip.file.slice(offset, offset + length).text()).toBe('stored');
    expect(await textOf(zip, '/empty.txt')).toBe('');
    expect(zip.info(-1).notes).toEqual([]);
  });

  it('같은 이름, 폴더와 같은 이름, 빠져나가는 경로도 빠짐없이 따로 보임', async () => {
    const zip = await open(
      ['dup.txt', 'dup.txt', 'x', 'x/in.txt', '../../up.txt', '/abs.txt'].map(
        (name, i) => ({ name, data: String(i) })
      )
    );
    expect(names(zip).sort()).toEqual(
      ['..', '_', 'dup.txt', 'dup~2.txt', 'x', 'x~2'].sort()
    );
    expect(await textOf(zip, '/dup.txt')).toBe('0');
    expect(await textOf(zip, '/dup~2.txt')).toBe('1');
    expect(await textOf(zip, '/x~2')).toBe('2');
    expect(await textOf(zip, '/x/in.txt')).toBe('3');
    expect(await textOf(zip, '/\u2025/\u2025/up.txt')).toBe('4');
    expect(await textOf(zip, '/_/abs.txt')).toBe('5');
  });

  it('시각: 시간대가 있는 것을 먼저, DOS 시각은 적힌 그대로, 없는 날짜는 비움', async () => {
    const at = Date.UTC(2026, 5, 1, 3, 4, 5, 678);
    const zip = await open([
      { name: 'ntfs', extra: ntfsTimes(at, at + 1000, at - 1000) },
      { name: 'unix', extra: unixTime(at / 1000) },
      { name: 'dos' },
      { name: 'none', date: 0, time: 0 },
      { name: 'zero', extra: ntfsTimes(0, 0, 0) },
    ]);
    const all = zip.list('/').entries;
    const wall = Date.UTC(2026, 6, 15, 12, 34, 56);
    const times = all.map(({ modified, created, accessed, local }) => [
      modified,
      created,
      accessed,
      local,
    ]);
    expect(times).toEqual([
      [at, at - 1000, at + 1000, undefined],
      [Math.floor(at / 1000) * 1000, undefined, undefined, undefined],
      [wall, undefined, undefined, true],
      [undefined, undefined, undefined, undefined],
      [wall, undefined, undefined, true],
    ]);
  });
});

describe('이름의 인코딩', () => {
  const noted = async (items: ZipItem[]) => {
    const zip = await open(items);
    return [names(zip), zip.info(-1).notes];
  };
  it('UTF-8이면 표시가 없어도 그대로, 아니면 CP949·Shift_JIS·CP437로 짐작했다고 알림', async () => {
    expect(await noted([{ name: '한글.txt', flag: 0x800 }])).toEqual([
      ['한글.txt'],
      [],
    ]);
    expect(await noted([{ name: '맥.txt' }])).toEqual([['맥.txt'], []]);
    expect(await noted([{ name: KOREAN, data: 'x' }])).toEqual([
      ['보고서'],
      ['zipNamesCP949'],
    ]);
    // 'テスト.txt'
    expect(
      await noted([{ name: hex('83 65 83 58 83 67 2e 74 78 74') }])
    ).toEqual([['テスト.txt'], ['zipNamesShift_JIS']]);
    // 'café.txt'
    expect(await noted([{ name: hex('63 61 66 82 2e 74 78 74') }])).toEqual([
      ['café.txt'],
      ['zipNamesCP437'],
    ]);
  });
  it('자주 쓰지 않는 한글(똠방)이 섞여도 CP949', () => {
    expect(guessEncoding([hex('8c 63 b9 e6'), KOREAN])).toBe('CP949');
    expect(guessEncoding([Buffer.from('a.txt')])).toBeNull();
  });
});

describe('조작되거나 손상된 ZIP', () => {
  it('CRC나 앞의 헤더가 목록과 다르면 내용을 주되 다르다고 함', async () => {
    const zip = await open([
      { name: 'crc.txt', data: 'hello', crc: 1 },
      { name: 'crc0.txt', data: 'hello', crc: 1, method: 0 },
      { name: 'shown.txt', data: 'x', localName: 'other.exe' },
      { name: 'ok.txt', data: 'fine' },
      // 안드로이드의 zipalign이 넣는 빈칸
      { name: 'aligned.txt', data: 'fine', extra: Buffer.alloc(3) },
    ]);
    expect(await zip.extents('/crc.txt')).toMatchObject({ suspect: 'crc' });
    expect(await zip.extents('/crc0.txt')).toMatchObject({ suspect: 'crc' });
    expect(await textOf(zip, '/crc.txt')).toBe('hello');
    expect(await zip.extents('/shown.txt')).toMatchObject({
      suspect: 'header',
    });
    expect((await zip.extents('/ok.txt')).suspect).toBeUndefined();
    expect((await zip.extents('/aligned.txt')).suspect).toBeUndefined();
  });

  it('목록에서만 지운 파일, 앞뒤에 붙은 데이터를 알림', async () => {
    const items = [{ name: 'a.txt' }, { name: 'b.txt', data: 'b' }];
    const notes = async (...args: Parameters<typeof open>) =>
      (await open(...args)).info(-1).notes;
    const hidden = { name: 'secret.txt', data: 'hidden', unlisted: true };
    // 맨 앞이면 다른 데이터가 앞에 붙은 것이기도 함
    expect(await notes([hidden, ...items])).toEqual([
      'zipUnlisted',
      'zipBefore',
    ]);
    expect(await notes([items[0], hidden, items[1]])).toEqual(['zipUnlisted']);
    expect(await notes([...items, hidden])).toEqual(['zipUnlisted']);
    expect(await notes(items, { before: 'MZ'.repeat(3000) })).toEqual([
      'zipBefore',
    ]);
    expect(await notes(items, { after: 'x'.repeat(100_000) })).toEqual([
      'zipAfter',
    ]);
    // 파일 안에 든 ZIP은 흔적이 아님
    const inner = { name: 'in.zip', data: makeZip(items), method: 0 };
    expect(await notes([inner, ...items])).toEqual([]);
  });

  it('폴더가 수만 겹이어도 메모리가 모자라지 않고, 파일은 빠지지 않음', async () => {
    const deep = 'a/'.repeat(30_000);
    const zip = await open([
      { name: `${deep}x.txt`, data: 'deep' },
      { name: deep, method: 0 },
      { name: 'b/y.txt', data: 'y' },
    ]);
    const all = zip.all().flat();
    expect(all.length).toBeLessThan(200);
    const files = all.filter((e) => !e.dir);
    expect(files.map((e) => e.name.slice(-5))).toEqual(['x.txt', 'y.txt']);
    expect(await textOf(zip, files[0].path)).toBe('deep');
  });

  it('열 수 없는 이유를 구별: 암호, 압축 방식, 크기, 망가짐, 목록이 없음', async () => {
    const zip = await open([
      { name: 'locked', data: 'x'.repeat(50), flag: 1 },
      { name: 'lzma', data: 'x', method: 14 },
      { name: 'huge', data: 'x', size: 2 ** 31 },
      { name: 'liar', data: Buffer.alloc(5_000_000), size: 100 },
      { name: 'broken', data: 'not deflate', method: 0 },
    ]);
    const why = (path: string) => zip.extents(path).catch((e) => e.message);
    expect(zip.list('/').entries.slice(0, 2)).toMatchObject([
      { encrypted: true, closed: 'password' },
      { closed: 'method' },
    ]);
    expect(await why('/locked')).toBe('ZIP_ENCRYPTED');
    expect(await why('/lzma')).toBe('ZIP_METHOD');
    expect(await why('/huge')).toBe('DISK_FILE_TOO_LARGE');
    expect(await why('/liar')).toBe('ZIP_DAMAGED');
    const cut = makeZip([{ name: 'a', data: 'x' }]).subarray(0, 40);
    await expect(ZipArchive.open(fileOf(cut))).rejects.toThrow(
      'ZIP_OPEN_FAILED'
    );
  });
});

describe('숨긴 내용과 잘못된 경고', () => {
  it('폴더나 빈 파일이라고 적고 넣어 둔 내용을 말없이 넘기지 않음', async () => {
    const zips = new ZipSessions();
    const { session } = await zips.open(
      fileOf(
        makeZip([
          { name: 'dir/', data: 'hidden in a folder', method: 0 },
          { name: 'zero.txt', data: 'not empty', size: 0 },
          { name: 'empty.txt', data: '' },
        ])
      )
    );
    const zip = zips.archive(session);
    expect(names(zip).sort()).toEqual(
      ['dir', 'dir~2', 'empty.txt', 'zero.txt'].sort()
    );
    expect(await textOf(zip, '/dir~2')).toBe('hidden in a folder');
    const { files, unread } = zips.searchable(session);
    expect([files.length, unread]).toEqual([1, 1]);
    const { unchecked } = await zips.scan(session, true, 100, 1000, true);
    expect(unchecked).toBe(1);
  });

  it('빈 파일을 다섯 바이트로 적은 것(Go)은 숨긴 내용이 아님', async () => {
    const zips = new ZipSessions();
    const empty = { data: hex('01 00 00 ff ff'), size: 0, crc: 0, method: 0 };
    // 압축 방식만 Deflate로 (내용은 이미 압축된 바이트)
    const bytes = makeZip([
      { name: 'a/__init__.py', ...empty },
      { name: 'b.txt', data: 'b' },
    ]);
    bytes.writeUInt16LE(8, 8);
    bytes.writeUInt16LE(8, bytes.indexOf('PK\x01\x02') + 10);
    const { session } = await zips.open(fileOf(bytes));
    expect(zips.searchable(session).unread).toBe(0);
    const { unchecked } = await zips.scan(session, true, 100, 1000, true);
    expect(unchecked).toBe(0);
    expect(await textOf(zips.archive(session), '/a/__init__.py')).toBe('');
  });

  it('경로에 적는 글자가 같아지는 이름도 서로 다른 내용으로', async () => {
    const zip = await open([
      { name: 'x/.', data: 'dot' },
      { name: 'x/\u2024', data: 'leader' },
    ]);
    const paths = zip.list('/x').entries.map((e) => e.path);
    expect(new Set(paths).size).toBe(2);
    expect(await Promise.all(paths.map((p) => textOf(zip, p)))).toEqual([
      'dot',
      'leader',
    ]);
  });

  it('유니코드 이름이 따로 있으면 짐작했다고 하지 않음', async () => {
    const raw = hex('ba b8 b0 ed');
    const name = Buffer.from('보고');
    const extra = Buffer.alloc(9 + name.length);
    extra.writeUInt16LE(0x7075, 0);
    extra.writeUInt16LE(5 + name.length, 2);
    extra[4] = 1;
    extra.writeUInt32LE(crc32(raw), 5);
    name.copy(extra, 9);
    const zip = await open([{ name: raw, extra }]);
    expect([names(zip), zip.info(-1).notes]).toEqual([['보고'], []]);
  });

  it('맥의 Finder가 적는 시각(0x5855)은 시간대가 있음', async () => {
    const extra = Buffer.alloc(12);
    extra.writeUInt16LE(0x5855, 0);
    extra.writeUInt16LE(8, 2);
    extra.writeUInt32LE(1_780_000_000, 4);
    extra.writeUInt32LE(1_780_000_001, 8);
    const [entry] = (await open([{ name: 'a', extra }])).list('/').entries;
    expect(entry.modified).toBe(1_780_000_001_000);
    expect(entry.local).toBeUndefined();
  });

  it('필요 없는 ZIP64 끝 표시(zip out.zip -)는 흔적이 아님', async () => {
    const plain = makeZip([{ name: '-', data: 'x' }]);
    const end = plain.subarray(-22);
    const record = Buffer.alloc(56);
    record.writeUInt32LE(0x06064b50, 0);
    record.writeBigUInt64LE(44n, 4);
    record.writeBigUInt64LE(1n, 24);
    record.writeBigUInt64LE(1n, 32);
    record.writeBigUInt64LE(BigInt(end.readUInt32LE(12)), 40);
    record.writeBigUInt64LE(BigInt(end.readUInt32LE(16)), 48);
    const locator = Buffer.alloc(20);
    locator.writeUInt32LE(0x07064b50, 0);
    locator.writeBigUInt64LE(BigInt(plain.length - 22), 8);
    locator.writeUInt32LE(1, 16);
    const zip = await ZipArchive.open(
      fileOf(Buffer.concat([plain.subarray(0, -22), record, locator, end]))
    );
    expect(zip.info(-1).notes).toEqual([]);
  });

  it('같은 파일을 겹쳐 읽어도 결과가 같고, 읽지 못했던 파일은 다시 읽음', async () => {
    const zip = await open([
      { name: 'a.txt', data: 'x'.repeat(9000), method: 0, localName: 'b.txt' },
      { name: 'ok.txt', data: 'fine' },
    ]);
    const [entry] = zip.list('/').entries;
    for (let i = 0; i < 100; i++) {
      const [found] = await Promise.all([
        zip.extents('/a.txt'),
        zip.check({ ...entry }),
      ]);
      expect(found.suspect).toBe('header');
      await zip.content('/ok.txt');
    }
    const broken = vi
      .spyOn(Blob.prototype, 'arrayBuffer')
      .mockRejectedValue(new DOMException('gone', 'NotReadableError'));
    // 드라이브가 빠진 것이지 손상된 것이 아님
    const other = await ZipArchive.open(fileOf(makeZip([]))).catch((e) => e);
    expect(other.name).toBe('NotReadableError');
    broken.mockRestore();
    expect(await textOf(zip, '/ok.txt')).toBe('fine');
  });

  it('취소하고 다시 훑으면 앞의 것이 끝나도 뒤의 것은 이어짐', async () => {
    const zips = new ZipSessions();
    const items = Array.from({ length: 6 }, (_, i) => ({
      name: `${i}.txt`,
      data: 'x',
    }));
    const { session } = await zips.open(fileOf(makeZip(items)));
    const old = zips.scan(session, true, 100, 1000, true);
    const first = await zips.scan(session, true, 2, 1000, true);
    await old;
    expect(first.done).toBe(false);
    expect((await zips.scan(session, false, 100, 1000, true)).done).toBe(true);
  });
});

describe('전체 훑기', () => {
  it('나눠서 훑어도 모든 항목이 한 번씩, 확장자와 다른 내용을 찾음', async () => {
    const jpg = Buffer.concat([hex('ff d8 ff e0'), Buffer.alloc(20_000, 7)]);
    const zips = new ZipSessions();
    const { session } = await zips.open(
      fileOf(
        makeZip([
          ...Array.from({ length: 25 }, (_, i) => ({
            name: `d${i % 3}/f${i}.txt`,
            data: 'plain text',
          })),
          { name: 'fake.txt', data: jpg },
          { name: 'real.jpg', data: jpg },
          { name: 'locked.jpg', data: jpg, flag: 1 },
        ])
      )
    );
    const seen: string[] = [];
    const wrong: string[] = [];
    let step;
    let restart = true;
    do {
      step = await zips.scan(session, restart, 4, 1000, true);
      restart = false;
      for (const { entries } of step.folders)
        for (const e of entries) {
          seen.push(e.path);
          if (e.mismatch) wrong.push(e.path);
          expect(e).not.toHaveProperty('source');
        }
    } while (!step.done);
    expect(seen).toHaveLength(3 + 28);
    expect(new Set(seen).size).toBe(seen.length);
    expect(wrong).toEqual(['/fake.txt']);
    expect(step.unchecked).toBe(1);
    const { files, unread } = zips.searchable(session);
    expect([files.length, unread]).toEqual([27, 1]);
    zips.close(session);
    expect(() => zips.archive(session)).toThrow();
  });

  it('보통의 zip 프로그램이 만든 것도 경고 없이', async () => {
    const script =
      'import zipfile,sys\nz=zipfile.ZipFile(sys.stdout.buffer,"w",zipfile.ZIP_DEFLATED)\n' +
      'for i in range(300): z.writestr(f"d{i%7}/f{i}.txt","x"*i)\nz.close()';
    // 뒤로 돌아갈 수 없는 출력이라, 크기를 내용 뒤에 적음 (data descriptor)
    const bytes = execFileSync('python3', ['-c', script]);
    const zip = await ZipArchive.open(fileOf(bytes));
    expect(zip.info(-1).notes).toEqual([]);
    expect(zip.all().flat()).toHaveLength(307);
    const found = await zip.extents('/d5/f299.txt');
    expect(found).toMatchObject({ size: 299 });
    expect(found.suspect).toBeUndefined();
  });
});
