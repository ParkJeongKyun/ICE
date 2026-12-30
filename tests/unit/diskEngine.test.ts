/** 디스크 엔진(The Sleuth Kit + libewf + wimlib)과 그 위의 규칙 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { vi, beforeAll, describe, expect, it } from 'vitest';
import { DISK_RUNTIME_PATH, WASM_MANIFEST } from '@/constants/wasm';
import { mismatched } from '@/workers/disk/content';
import { Engine, EngineError, type DiskSource } from '@/workers/disk/engine';
import { EWF_MISSING } from '@/workers/disk/ewf';
import { DiskSessions, NoSession } from '@/workers/disk/sessions';
import { overlapping, type Item } from '@/workers/disk/volume';
import type { DiskImage } from '@/workers/disk/image';
import { Walker } from '@/workers/disk/walk';
import { Wof } from '@/workers/disk/wof';
import { searchBytes, textPatterns } from '@/utils/byteSearch';
import { FileFinder } from '@/utils/diskContent';
import { CHUNK, toEwf } from '../fixtures/ewf';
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

/** E01의 맨 끝(done) 앞에 취득 때 읽지 못한 섹터 목록(error2)을 끼워 넣음 */
function withReadErrors(ewf: Buffer, errors: [first: number, count: number][]) {
  const SECTION = 76;
  const done = ewf.length - SECTION;
  const list = Buffer.alloc(520 + errors.length * 8 + 4);
  list.writeUInt32LE(errors.length, 0);
  list.writeUInt32LE(adler32(list.subarray(0, 516)), 516);
  errors.forEach(([first, count], i) => {
    list.writeUInt32LE(first, 520 + i * 8);
    list.writeUInt32LE(count, 524 + i * 8);
  });
  const end = list.length - 4;
  list.writeUInt32LE(adler32(list.subarray(520, end)), end);
  const section = (type: string, next: number, size: number) => {
    const b = Buffer.alloc(SECTION);
    b.write(type, 'latin1');
    b.writeBigUInt64LE(BigInt(next), 16);
    b.writeBigUInt64LE(BigInt(size), 24);
    b.writeUInt32LE(adler32(b.subarray(0, 72)), 72);
    return b;
  };
  const moved = done + SECTION + list.length;
  return Buffer.concat([
    ewf.subarray(0, done),
    section('error2', moved, SECTION + list.length),
    list,
    section('done', moved, 0),
  ]);
}
const adler32 = (bytes: Uint8Array) => {
  let a = 1;
  let b = 0;
  for (const v of bytes) {
    a = (a + v) % 65521;
    b = (b + a) % 65521;
  }
  return ((b << 16) | a) >>> 0;
};

let engine: Engine;
let disks: DiskSessions;
beforeAll(async () => {
  const wasm = join(root, 'public', WASM_MANIFEST.disk);
  engine = await Engine.load(
    createRequire(import.meta.url)(join(root, 'public', DISK_RUNTIME_PATH)),
    { locateFile: () => wasm }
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

/** 읽다가 문제가 생겼을 때: 없는 것을 있는 것처럼, 틀린 것을 맞는 것처럼 보이지 않게 */
describe('읽기 문제', () => {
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
    // 여는 동안에는 읽지 않는 조각
    expect(notes).not.toContain('startCorrupt');
    expect(() => disks.read(session, 0, '/$UpCase', 0, 131_072)).toThrow(
      'damaged'
    );
    for (let i = 0; i < 2; i++)
      expect(disks.list(session, 0, '/').partial).toBe(true);
    const b = new Uint8Array(4 << 20);
    expect(disks.raw(session, 0, b).damaged).toBe(true);
  });

  it('볼륨의 시작 부분이 손상된 E01: 이미지에 안내', () => {
    const bytes = fixture('ntfs.E01');
    for (let i = 0; i < 16; i++) bytes[22925 + i] ^= 0xff;
    const { notes } = disks.open([source('a.E01', bytes)]);
    expect(notes).toContain('startCorrupt');
  });

  it('취득 때 읽지 못한 섹터가 적힌 E01: 수를 보이고 이미지에 안내', () => {
    const { info, notes } = disks.open([
      source(
        'a.E01',
        withReadErrors(fixture('ntfs.E01'), [
          [10, 8],
          [100, 3],
        ])
      ),
    ]);
    expect(info?.read_errors).toBe('11');
    expect(notes).toContain('readErrors');
    expect(open('ntfs.E01').notes).not.toContain('readErrors');
  });

  it.each([
    ['끊김', 0],
    ['맴돎', 2],
  ])('FAT 폴더의 사슬이 %s: 일부만 읽은 것으로', (_, next) => {
    const image = fixture('disk.img');
    const whole = disks.open([source('a.img', image)]);
    expect(disks.list(whole.session, 1, '/MANY').partial).toBe(false);

    const start = whole.partitions[0].start;
    const boot = image.subarray(start);
    const fat = start + boot.readUInt16LE(14) * 512;
    const size = boot.readUInt16LE(22) * 512;
    // MANY 폴더의 첫 클러스터
    const root = image.indexOf('MANY       ', start + size);
    const cluster = image.readUInt16LE(root + 26);
    for (let copy = 0; copy < boot[16]; copy++) {
      const at = fat + copy * size + Math.floor((cluster * 3) / 2);
      const old = image.readUInt16LE(at);
      const value = next ? cluster : 0;
      image.writeUInt16LE(
        cluster % 2 ? (old & 0xf) | (value << 4) : (old & 0xf000) | value,
        at
      );
    }
    const { session } = disks.open([source('b.img', image)]);
    expect(disks.list(session, 1, '/MANY').partial).toBe(true);
    expect(disks.list(session, 1, '/').partial).toBe(false);
  });

  it('이름만 남은 옛 폴더가 먼저 나와도, 그 번호를 쓰는 진짜 폴더에 들어감', () => {
    const folder = (name: string, elsewhere?: 'place') => ({
      name,
      path: `/${name}`,
      dir: true,
      deleted: true,
      inode: 100,
      elsewhere,
    });
    const image = {
      id: 1,
      engine: {},
      layout: { partitions: [{ index: 1, fs: 'ntfs' }] },
      volume: () => ({ info: { root: 5 }, keepOnly() {} }),
      list: (_: number, path: string) => ({
        partial: false,
        items: path === '/' ? [folder('old', 'place'), folder('real')] : [],
      }),
    } as unknown as DiskImage;
    const walk = new Walker(image);
    while (walk.next());
    expect(walk.folders).toBe(2);
    expect(walk.failed).toBe(0);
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

  it('exFAT: 조각난 폴더의 경계에 걸친 파일도 실제로 쓴 크기를 제자리에서 읽음', () => {
    const image = emptyExfat();
    const used = (c: number, next: number) => {
      image[at(2) + ((c - 2) >> 3)] |= 1 << ((c - 2) & 7);
      image.writeUInt32LE(next, 512 + 4 * c);
    };
    const END = 0xffffffff;
    // 폴더: 10번 다음은 바로 뒤의 11번이 아니라 14번
    used(10, 14);
    used(14, END);
    [11, 20, 21, 22, 23, 24].forEach((c) => used(c, END));
    image.set(entry('dir', 10, 1024, { dir: true, pieces: true }), at(3) + 96);
    image.fill(0x41, at(20), at(25));
    const files = Buffer.concat(
      [20, 21, 22, 23, 24, 25].map((c) => entry(`f${c}`, c, 512))
    ); // 항목 셋씩이라 여섯째 파일의 첫 항목이 10번의 마지막
    image.set(files.subarray(0, 512), at(10));
    image.set(files.subarray(512), at(14));
    used(25, END);
    image.fill(0x41, at(25), at(26));

    const { session } = disks.open([source('x.img', image)]);
    const { entries, partial } = disks.list(session, 0, '/dir');
    expect(partial).toBe(false);
    expect(entries.map((e) => e.name)).toContain('f25');
    for (const { path } of entries)
      expect(
        disks.read(session, 0, path, 0, 512).every((v) => v === 0x41)
      ).toBe(true);
  });

  it('FAT 계열: 같은 폴더의 지워진 두 파일이 한 자리를 썼으면 내용 불확실, 이름만 바꾼 것은 아님', () => {
    const image = emptyExfat();
    image.set(
      Buffer.concat([
        entry('a', 20, 512, { gone: true }),
        entry('b', 20, 300, { gone: true }),
        entry('old', 30, 512, { gone: true }),
        entry('new', 30, 512, { gone: true }),
      ]),
      at(3) + 96
    );
    const { session } = disks.open([source('x.img', image)]);
    const { entries } = disks.list(session, 0, '/');
    expect(entries.map((e) => [e.name, e.doubt])).toEqual([
      ['a', 'shared'],
      ['b', 'shared'],
      ['old', undefined],
      ['new', undefined],
    ]);
  });

  it('FAT 계열: 다른 폴더의 지워진 파일과 겹쳐도 내용 불확실', () => {
    const image = emptyExfat();
    image.set(
      Buffer.concat([
        entry('one', 11, 512, { dir: true }),
        entry('two', 12, 512, { dir: true }),
      ]),
      at(3) + 96
    );
    image[at(2) + 1] |= 0b110; // 폴더 둘도 쓰는 중
    image.set(
      Buffer.concat([
        entry('a', 20, 512, { gone: true }),
        entry('c', 30, 512, { gone: true }),
      ]),
      at(11)
    );
    image.set(entry('b', 20, 300, { gone: true }), at(12));
    const { session } = disks.open([source('x.img', image)]);
    const doubts = (path: string) =>
      disks.list(session, 0, path).entries.map((e) => [e.name, e.doubt]);
    expect(doubts('/one')).toEqual([
      ['a', 'shared'],
      ['c', undefined],
    ]);
    expect(doubts('/two')).toEqual([['b', 'shared']]);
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

  it('읽을 수 없는 파티션의 자리가 섞여 있어도 나머지 자리는 그대로 찾음', () => {
    const { session, partitions } = open('disk.img');
    const broken = partitions.find((p) => !p.fs)!;
    const photo = all(session).find((e) => e.name === 'IMG_0001.JPG')!;
    const { extents } = disks.extents(session, 1, photo.path);
    const offsets = [broken.start + 3, extents![0].offset + 5];
    let step = disks.locate(session, offsets, true, 10_000);
    const { spots } = step;
    const owners = [...step.owners];
    while (!step.done) {
      step = disks.locate(session, null, true, 10_000);
      owners.push(...step.owners);
    }
    expect(spots).toEqual([
      { partition: broken.index, use: 'unknown' },
      { partition: 1, use: 'used' },
    ]);
    expect(owners.filter((o) => o.hit === 0)).toEqual([]);
    expect(owners.find((o) => o.hit === 1)).toMatchObject({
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
    // 모든 쌍을 비교한 것과 같음 (한 주인의 조각이 여럿이어도)
    let seed = 1;
    const random = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
    for (let round = 0; round < 300; round++) {
      const spans = Array.from({ length: 8 }, (_, i) => {
        const from = random(30);
        return [from, from + 1 + random(9), `${i}`, random(3)] as [
          number,
          number,
          string,
          number,
        ];
      });
      const owners = new Set<number>();
      for (const a of spans)
        for (const b of spans)
          if (a[3] !== b[3] && a[0] < b[1] && b[0] < a[1]) owners.add(a[3]);
      const found = overlapping([...spans]);
      expect(new Set([...found].map((key) => spans[+key][3]))).toEqual(owners);
    }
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

describe('유닉스 계열 (리눅스와 macOS로 만든 작은 이미지)', () => {
  const load = (name: string) => {
    const info = disks.open([source(name, gunzipSync(fixture(`${name}.gz`)))]);
    const items = new Map(all(info.session).map((e) => [e.path, e]));
    const read = (path: string) => {
      const { index } = info.partitions[0];
      const { size } = items.get(path)!;
      return Buffer.from(disks.read(info.session, index, path, 0, size));
    };
    return { info, items, read };
  };

  it('ext4: 1970년 전의 시각, 권한, 링크, 빈 구간, 크기까지 지워진 파일', () => {
    const { info, items, read } = load('ext4.img');
    expect(info.partitions).toMatchObject([{ fs: 'ext4', label: 'ICE-EXT4' }]);
    expect(info.partitions[0].also).toBeUndefined();
    expect(read('/hello.txt').toString()).toBe('hello ext4');
    expect(items.get('/old.txt')).toMatchObject({
      modified: -100_000_000_000,
      owner: '-rw-r----- 1000:1001',
    });
    expect(items.get('/link')).toMatchObject({ link: 'hello.txt', size: 0 });
    expect(items.get('/long-link')!.link).toBe(`/${'x'.repeat(100)}`);
    const holes = Buffer.alloc(300_000);
    holes.fill('A', 0, 3000).fill('B', 200_000, 203_000);
    expect(read('/문서/holes.bin').equals(holes)).toBe(true);
    // 지우면 내용의 자리도 사라짐: 빈 파일인 것처럼 보이지 않게, 지운 시각은 남음
    const gone = [...items.values()].filter((e) => e.deleted);
    expect(gone).toHaveLength(3);
    for (const e of gone)
      expect(e).toMatchObject({
        elsewhere: 'place',
        removed: expect.any(Number),
      });
  });

  it('ext4: 48비트 블록 번호의 위쪽 16비트를 아래쪽에 섞어 다른 자리를 읽지 않음 (16TB가 넘는 볼륨)', () => {
    const image = gunzipSync(fixture('ext4.img.gz'));
    const at = image.indexOf('hello ext4');
    const [{ start }] = disks.open([source('a.img', image)]).partitions;
    const block = 1024 << image.readUInt32LE(start + 1024 + 24);
    // extent 머리(F30A)와 그 뒤의 첫 항목: 논리 블록 0, 길이 1, 위쪽 16비트, 아래쪽 32비트
    const entry = Buffer.alloc(12);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt32LE((at - start) / block, 8);
    let place = -1;
    for (let i = image.indexOf(entry); i >= 0; i = image.indexOf(entry, i + 1))
      if (image.readUInt16LE(i - 12) === 0xf30a) place = i;
    expect(place).toBeGreaterThan(0);
    image.writeUInt16LE(1, place + 6);
    const { session } = disks.open([source('b.img', image)]);
    const item = disks['of'](session).image.item(0, '/hello.txt');
    expect(item.attr![8][0][0]).toBe(2 ** 32 + (at - start) / block);
  });

  it('HFS+: 맥 파티션 표, 리소스 포크와 확장 속성, 압축된 파일', () => {
    const { info, items, read } = load('hfs.img');
    expect(info).toMatchObject({
      table: 'apm',
      partitions: [{ fs: 'hfs', type: 'Apple_HFS' }],
    });
    expect(read('/fork.txt').toString()).toBe('data fork');
    expect(read('/fork.txt:rsrc').toString()).toBe('resource fork');
    expect(read('/fork.txt:user.note').toString()).toBe('a note');
    expect(items.get('/fork.txt:rsrc')!.ads).toBe(true);
    expect(read('/z/packed.txt').toString()).toBe(
      'packed text\n'.repeat(20000)
    );
    expect(items.get('/link')!.link).toBe('fork.txt');
    expect(read('/폴더/a.txt'.normalize('NFD')).toString()).toBe('a');
  });

  it('APFS: 컨테이너 안의 볼륨, 복제한 파일, 압축된 파일', () => {
    const { info, items, read } = load('apfs.img');
    expect(info.partitions).toMatchObject([
      { index: 0, fs: 'apfs', label: 'ICE-APFS', volume: 1 },
    ]);
    expect(read('/a.txt').toString()).toBe('on apfs');
    expect(read('/clone.txt').toString()).toBe('on apfs');
    expect(read('/a.txt:rsrc').toString()).toBe('rsrc');
    expect(read('/z/packed.txt').toString()).toBe(
      'packed text\n'.repeat(20000)
    );
    expect(items.get('/link')!.link).toBe('a.txt');
  });

  it('CD: 긴 이름과 권한(Rock Ridge), 지워진 것은 없음', () => {
    const { info, items, read } = load('disc.iso');
    expect(info.partitions).toMatchObject([
      { fs: 'iso9660', label: 'ICE_DISC' },
    ]);
    expect(read('/even.txt').toString()).toBe('on a disc');
    expect(items.get('/even.txt')!.owner).toBe('-rw-r----- 0:0');
    expect(read('/dir/A long Rock Ridge name 한글.txt').toString()).toBe(
      'long'
    );
    expect([...items.values()].some((e) => e.deleted)).toBe(false);
  });

  it('APFS: 읽다가 뽑아도, 다시 꽂으면 그대로 읽음', () => {
    const usb = pluggable('a.img', gunzipSync(fixture('apfs.img.gz')));
    const { session } = disks.open([usb.file]);
    const before = all(session);
    usb.gone = true;
    expect(() => disks.raw(session, 0, new Uint8Array(1 << 20))).toThrow();
    usb.gone = false;
    expect(all(session)).toEqual(before);
    expect(disks.list(session, 0, '/').entries).not.toHaveLength(0);
  });

  it('CD: 섹터마다 머리가 붙은 이미지(2352바이트)는 읽되, 자리는 모른다고 함', () => {
    const iso = gunzipSync(fixture('disc.iso.gz'));
    const count = Math.ceil(iso.length / 2048);
    const raw = Buffer.alloc(count * 2352);
    for (let i = 0; i < count; i++) {
      raw.fill(0xff, i * 2352 + 1, i * 2352 + 11);
      iso.copy(raw, i * 2352 + 16, i * 2048, (i + 1) * 2048);
    }
    const { session } = disks.open([source('cd.bin', raw)]);
    const text = disks.read(session, 0, '/even.txt', 0, 9);
    expect(Buffer.from(text).toString()).toBe('on a disc');
    expect(disks.extents(session, 0, '/even.txt').extents).toBeNull();
  });

  it('CD: 4GB가 넘어 이름이 같은 조각들로 나뉜 파일은 하나로', () => {
    const { items, read } = load('manyParts.iso');
    expect(items.has('/BIG1~2.TXT')).toBe(false);
    const text = read('/BIG1.TXT').toString();
    expect(text).toHaveLength(2048 + 12);
    expect(text.slice(0, 2048)).toBe(
      'first part \n'.repeat(171).slice(0, 2048)
    );
    expect(text.slice(2048)).toBe('second part\n');
  });

  it('CD: 함께 든 UDF는 읽지 않는다고 알림', () => {
    const iso = gunzipSync(fixture('disc.iso.gz'));
    let sector = 16;
    while (iso.subarray(sector * 2048, (sector + 1) * 2048).some(Boolean))
      sector++;
    expect(sector).toBeLessThan(48);
    iso.write('NSR02', sector * 2048 + 1, 'latin1');
    const { partitions } = disks.open([source('udf.iso', iso)]);
    expect(partitions).toMatchObject([{ fs: 'iso9660', also: 'UDF' }]);
  });

  it('HFS+: 옛 HFS로 감싼 볼륨도 내용의 자리가 맞음', () => {
    const disk = gunzipSync(fixture('hfs.img.gz'));
    const [{ start, size }] = disks.open([source('h.img', disk)]).partitions;
    const first = 16;
    const block = 4096;
    const wrapped = Buffer.alloc(first * 512 + size + 1024);
    wrapped.write('BD', 1024, 'latin1');
    wrapped.writeUInt32BE(block, 1024 + 20);
    wrapped.writeUInt16BE(first, 1024 + 28);
    wrapped.write('H+', 1024 + 124, 'latin1');
    wrapped.writeUInt16BE(0, 1024 + 126);
    wrapped.writeUInt16BE(Math.floor(size / block), 1024 + 128);
    disk.copy(wrapped, first * 512, start, start + size);
    const { session } = disks.open([source('w.img', wrapped)]);
    const [{ offset, length }] = disks.extents(
      session,
      0,
      '/fork.txt'
    ).extents!;
    expect(wrapped.toString('latin1', offset, offset + length)).toBe(
      'data fork'
    );
  });

  it.each(['hfs.img', 'apfs.img'])(
    '%s: 압축된 파일 안의 글도 내용 검색에 나옴',
    (name) => {
      const { info, read } = load(name);
      const patterns = textPatterns('packed text', false);
      const finder = new FileFinder(patterns);
      for (let first = true, done = false; !done; first = false) {
        const step = disks.locate(info.session, first ? [] : null, true, 1000);
        finder.add(step.hard);
        done = step.done;
      }
      const found = [];
      while (finder.waiting)
        found.push(
          ...finder.run(1000, (file, from, length) =>
            disks.read(
              info.session,
              file.partition,
              file.entry.path,
              from,
              length
            )
          )
        );
      const content = read('/z/packed.txt');
      const { matches } = searchBytes(
        (from, length) => content.subarray(from, from + length),
        content.length,
        patterns
      );
      expect(found.length).toBeGreaterThan(0);
      expect(found.slice(0, 100).map((f) => f.match.index)).toEqual(
        matches.slice(0, 100).map((m) => m.index)
      );
    }
  );

  it('HFS+: 속성이 손상돼 크기를 모르는 압축 파일은 빈 파일로 보이지 않고, 읽히는 파일은 그대로', () => {
    const ewf = toEwf(gunzipSync(fixture('hfs.img.gz')));
    ewf.bytes[ewf.at(2 * CHUNK) + 5] ^= 0xff;
    const { session } = disks.open([source('a.E01', ewf.bytes)]);
    const of = (path: string) => all(session).find((e) => e.path === path);
    expect(of('/z/packed.txt')).toMatchObject({ size: 0, elsewhere: 'place' });
    expect(of('/fork.txt')!.elsewhere).toBeUndefined();
  });

  it('ext2: 자리를 적은 블록이 자기를 가리켜도 오래 걸리지 않고 오류로, 조각이 아주 많은 파일도 바로 열림', () => {
    const image = gunzipSync(fixture('indirect.ext2.gz'));
    const block = 1024 << image.readUInt32LE(1024 + 24);
    const groups = (image.readUInt32LE(1024 + 20) + 1) * block;
    const inodeSize = image.readUInt16LE(1024 + 88);
    const { session: whole } = disks.open([source('a.img', image)]);
    const id = +all(whole).find((e) => e.path === '/big.bin')!.id!;
    const inode = image.readUInt32LE(groups + 8) * block + (id - 1) * inodeSize;
    // 간접 블록의 모든 칸이 자기 자신, 크기는 200MB라고
    const own = image.readUInt32LE(inode + 40 + 12 * 4);
    for (let i = 0; i < block; i += 4)
      image.writeUInt32LE(own, own * block + i);
    image.writeUInt32LE(own, inode + 40 + 13 * 4);
    image.writeUInt32LE(200 << 20, inode + 4);
    const open = () => {
      const started = performance.now();
      const { session } = disks.open([source('b.img', image)]);
      expect(disks.list(session, 0, '/').entries.map((e) => e.name)).toContain(
        'big.bin'
      );
      expect(performance.now() - started).toBeLessThan(5000);
      return session;
    };
    const session = open();
    expect(() => disks.read(session, 0, '/big.bin', 0, 100)).toThrow();
    // 볼륨이 충분히 크다고 하면 조각 20만 개짜리 파일
    image.writeUInt32LE(400_000, 1024 + 4);
    open();
  });

  it('ext2: 살아 있는 파일의 이름을 .. 으로 바꿔 숨겨도 보임', () => {
    const image = gunzipSync(fixture('ext2.img.gz'));
    const before = all(disks.open([source('a.img', image)]).session);
    const name = before.find((e) => !e.dir && e.path === `/${e.name}`)!.name;
    // 디렉터리 항목: 이름 길이(1바이트), 종류(1 = 파일), 이름
    const at = image.indexOf(
      Buffer.concat([Buffer.from([name.length, 1]), Buffer.from(name)])
    );
    expect(at).toBeGreaterThan(0);
    image[at] = 2;
    image.write('..', at + 2);
    const { session } = disks.open([source('b.img', image)]);
    const names = disks.list(session, 0, '/').entries.map((e) => e.name);
    expect(names).toContain('..');
    expect(names).toHaveLength(
      before.filter((e) => e.path === `/${e.name}`).length
    );
  });

  it('ext2: 자리를 적은 블록 일부가 손상된 파일도, 아는 자리에서 찾은 것은 그 파일의 것으로', () => {
    const image = gunzipSync(fixture('indirect.ext2.gz'));
    const whole = disks.open([source('a.img', image)]);
    const [first] = disks.extents(whole.session, 0, '/big.bin').extents!;
    const ewf = toEwf(image);
    let seen = 0;
    for (let i = 0; i * CHUNK < image.length; i++) {
      // 파일의 첫 자리가 든 조각은 그대로
      if (i === Math.floor(first.offset / CHUNK)) continue;
      if (!image.subarray(i * CHUNK, (i + 1) * CHUNK).some(Boolean)) continue;
      const bytes = Buffer.from(ewf.bytes);
      bytes[ewf.at(i * CHUNK) + 5] ^= 0xff;
      let session;
      try {
        ({ session } = disks.open([source('a.E01', bytes)]));
      } catch {
        continue;
      }
      const file = all(session).find((e) => e.path === '/big.bin');
      if (file?.elsewhere) {
        seen++;
        const owners = [];
        let unread = 0;
        for (let at: number[] | null = [first.offset], done = false; !done; ) {
          const step = disks.locate(session, at, true, 1000);
          at = null;
          owners.push(...step.owners);
          ({ done, unread } = step);
        }
        expect(owners.at(-1)?.entry.path).toBe('/big.bin');
        expect(unread).toBeGreaterThan(0);
      }
      disks.close(session);
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('ext2: 어느 조각이 손상돼도 틀린 내용이나 빠진 파일을 말없이 보이지 않음', () => {
    const image = gunzipSync(fixture('indirect.ext2.gz'));
    const ewf = toEwf(image);
    const contents = (bytes: Uint8Array) => {
      const { session, partitions } = disks.open([source('a.E01', bytes)]);
      const items = all(session).map((e) => {
        let data: string | null = null;
        if (!e.dir && !e.elsewhere && !e.doubt && !e.overwritten)
          try {
            const size = Math.min(e.size, 4 << 20);
            const { index } = partitions[0];
            data = hash('md5', disks.read(session, index, e.path, 0, size));
          } catch {
            // 읽지 못한다고 한 것
          }
        return [e.path, data] as const;
      });
      const { failed } = disks.scan(session, true, 5000, 1000, false);
      disks.close(session);
      return { items: new Map(items), failed };
    };
    const whole = contents(ewf.bytes);
    for (let i = 0; i * CHUNK < image.length; i++) {
      if (!image.subarray(i * CHUNK, (i + 1) * CHUNK).some(Boolean)) continue;
      const bytes = Buffer.from(ewf.bytes);
      bytes[ewf.at(i * CHUNK) + 5] ^= 0xff;
      let damaged;
      try {
        damaged = contents(bytes);
      } catch {
        continue; // 볼륨의 시작이 손상돼 열지 못함
      }
      for (const [path, data] of damaged.items)
        if (data && whole.items.has(path))
          expect([i, path, data]).toEqual([i, path, whole.items.get(path)]);
      if (damaged.items.size < whole.items.size)
        expect(damaged.failed).toBeGreaterThan(0);
    }
  });

  // engine/disk/tsk.patch가 고친 것: 라이브러리를 올리다 패치가 빠지면 여기서 드러남
  it('ext2: 확장된 시각과 만든 시각, 아주 큰 빈 구간, 크기가 망가진 폴더', () => {
    // 리눅스 커널이 쓴 시각 (32비트를 넘는 연도, 나노초)
    const began = performance.now();
    const { info, items } = load('ext2.img');
    // 빈 구간을 블록마다 세면 몇 초가 걸림
    expect(performance.now() - began).toBeLessThan(3000);
    expect(items.get('/y1950.txt')!.modified).toBe(
      Date.UTC(1950, 2, 4, 5, 6, 7, 123)
    );
    expect(items.get('/y2200.txt')!.modified).toBe(
      Date.UTC(2200, 0, 2, 3, 4, 5, 250)
    );
    expect(items.get('/y1950.txt')!.created).toBeGreaterThan(
      Date.UTC(2026, 0, 1)
    );
    const { index } = info.partitions[0];
    expect(items.get('/hole.bin')!.size).toBe(16 * 2 ** 30);
    const far = disks.read(info.session, index, '/hole.bin', 2 ** 33, 4096);
    expect(far.every((v) => !v)).toBe(true);
    expect(() => disks.list(info.session, index, '/sub')).toThrow();
  });

  it('UFS2: 만든 시각', () => {
    const { info, items } = load('ufs2.img');
    expect(info.partitions).toMatchObject([{ fs: 'ufs2' }]);
    expect(items.get('/y2060.txt')).toMatchObject({
      created: Date.UTC(2009, 1, 13, 23, 31, 30),
      modified: Date.UTC(2060, 0, 2, 3, 4, 5),
    });
  });

  it('UFS2: 폴더의 크기가 망가져도 끝없이 읽지 않음', () => {
    const bytes = gunzipSync(fixture('ufs2.img.gz'));
    // 맨 위 폴더(inode 2)의 크기
    bytes.writeBigUInt64LE(1n << 40n, 33_280 + 16);
    const { session, partitions } = disks.open([source('a.img', bytes)]);
    expect(() => disks.list(session, partitions[0].index, '/')).toThrow();
  });

  it('HFS+: 폴더가 많아도 모두 열림', () => {
    const { info } = load('hfsFolders.img');
    const { index } = info.partitions[0];
    const { entries } = disks.list(info.session, index, '/');
    const folders = entries.filter((e) => e.name.startsWith('folder number'));
    expect(folders).toHaveLength(1500);
    for (const { path } of folders)
      expect(disks.list(info.session, index, path).partial).toBe(false);
  });

  it('CD: 이름이 길어 여러 조각에 나뉘어도 끝까지', () => {
    const { items } = load('longNames.iso');
    const names = [...items.values()].map((e) => e.name);
    for (const length of [230, 249, 250, 251, 255])
      expect(names.filter((n) => n.length === length)).toHaveLength(1);
  });

  it.each([
    ['apfs.img', 397_386, 0],
    ['apfs.img', 397_349, 212],
    ['apfs.img', 397_546, 0],
    ['disc.iso', 32_907, 0],
  ])('한 바이트가 망가진 %s (%d)에서도 엔진이 죽지 않음', (name, at, value) => {
    const bytes = gunzipSync(fixture(`${name}.gz`));
    bytes[at] = value;
    try {
      all(disks.open([source(name, bytes)]).session);
    } catch (error) {
      expect(error).toBeInstanceOf(EngineError);
    }
    // 그 뒤로도 다른 이미지를 읽음
    expect(all(open('disk.img').session).length).toBeGreaterThan(300);
  });

  it('다루지 않는 파일시스템을 알아보느라 멈추지 않음', () => {
    // FAT처럼 보이지만 안이 엉뚱한 값인 볼륨 (YAFFS2로 알아보려다 끝없이 훑던 것)
    const bytes = Buffer.alloc(8 << 20);
    let seed = 7;
    for (let i = 0; i < bytes.length; i++)
      bytes[i] = (seed = (seed * 48271) % 2147483647) >> 8;
    bytes.set(fixture('disk.img').subarray(32_768, 32_768 + 512));
    try {
      disks.open([source('noise.img', bytes)]);
    } catch (error) {
      expect(error).toBeInstanceOf(EngineError);
    }
  });
});
