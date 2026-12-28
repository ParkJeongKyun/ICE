/** BitLocker 볼륨의 잠금을 풀면 디스크의 자리는 그대로이고 내용만 평문으로 읽힘 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { DISK_RUNTIME_PATH, WASM_MANIFEST } from '@/constants/wasm';
import { Engine, type DiskSource } from '@/workers/disk/engine';
import { DiskSessions } from '@/workers/disk/sessions';
import {
  bitLocker,
  lockPartition,
  PASSWORD,
  RECOVERY,
  RECOVERY_ID,
  type BitLockerOptions,
} from '../fixtures/bitlocker';

vi.setConfig({ testTimeout: 30_000, hookTimeout: 30_000 });

const root = join(__dirname, '../..');
const plain = readFileSync(join(root, 'tests/fixtures/disk.img'));
const source = (bytes: Uint8Array, gone?: () => boolean): DiskSource => ({
  name: 'locked.img',
  size: bytes.length,
  read(offset, target) {
    if (gone?.()) throw new Error('unplugged');
    const part = bytes.subarray(offset, offset + target.length);
    target.set(part);
    return part.length;
  },
});
const sha = (b: Uint8Array) => createHash('sha256').update(b).digest('hex');

let disks: DiskSessions;
let start = 0;
let size = 0;
beforeAll(async () => {
  disks = new DiskSessions(
    await Engine.load(
      createRequire(import.meta.url)(join(root, 'public', DISK_RUNTIME_PATH)),
      { locateFile: () => join(root, 'public', WASM_MANIFEST.disk) }
    )
  );
  ({ start, size } = disks.open([source(plain)]).partitions[0]);
});

function all(session: number) {
  const out = [];
  for (let restart = true, done = false; !done; restart = false) {
    const step = disks.scan(session, restart, 5000, 1000, false);
    out.push(...step.folders.flatMap((f) => f.entries));
    done = step.done;
  }
  return out;
}
const lock = (options?: BitLockerOptions) =>
  lockPartition(plain, start, size, options);

describe('BitLocker', () => {
  it('파티션 하나가 잠긴 디스크: 풀면 그 자리에서 폴더와 파일이 원래와 같음', () => {
    const { session, partitions } = disks.open([source(lock())]);
    expect(partitions[0]).toMatchObject({
      start,
      fs: '',
      kind: 'BitLocker',
      encrypted: true,
    });
    // 빈 글로 물으면 키가 필요하다는 것과, 어느 복구 키인지
    expect(disks.unlock(session, 1, '')).toEqual({
      state: 'need',
      keyId: RECOVERY_ID,
    });
    expect(disks.unlock(session, 1, 'nope')).toMatchObject({ state: 'wrong' });

    const { state, info } = disks.unlock(session, 1, PASSWORD);
    expect(state).toBe('open');
    expect(info!.partitions[0]).toEqual({
      ...disks.open([source(plain)]).partitions[0],
      unlocked: 'password',
    });
    const before = disks.open([source(plain)]);
    const want = all(before.session);
    expect(all(session)).toEqual(want);
    for (const e of want.filter((e) => !e.dir && !e.elsewhere).slice(0, 40))
      expect(sha(disks.read(session, 1, e.path, 0, e.size))).toBe(
        sha(disks.read(before.session, 1, e.path, 0, e.size))
      );
  });

  it('디스크의 자리가 그대로라, 내용을 찾은 자리도 원래 이미지와 같고 주인 파일이 나옴', () => {
    const { session } = disks.open([source(lock())]);
    disks.unlock(session, 1, RECOVERY);
    const whole = new Uint8Array(plain.length);
    disks.raw(session, 0, whole);
    const at = Buffer.from(whole).indexOf('ICE disk image test');
    expect(at).toBe(plain.indexOf('ICE disk image test'));
    const step = disks.locate(session, [at], true, 10_000);
    expect(step.owners.at(-1)).toMatchObject({
      offset: 0,
      entry: { path: '/readme.txt' },
    });
    // BitLocker가 쓰는 자리만 빼고 모든 바이트가 원래와 같음
    const differ = [];
    for (let i = 0; i < whole.length; i += 512)
      if (
        !Buffer.from(whole.subarray(i, i + 512)).equals(
          plain.subarray(i, i + 512)
        )
      )
        differ.push(i);
    expect(differ).toEqual([]);
  });

  it('이미지의 해시는 잠금을 풀어도 이미지에 적힌 그대로', () => {
    const locked = lock();
    const { session } = disks.open([source(locked)]);
    disks.unlock(session, 1, PASSWORD);
    const stored = new Uint8Array(locked.length);
    disks.raw(session, 0, stored, true);
    expect(sha(stored)).toBe(sha(locked));
    // 파일을 이미지에서 잘라 쓰면 암호문이 나오므로 위치를 주지 않음
    expect(disks.extents(session, 1, '/readme.txt').extents).toBeNull();
  });

  it.each<[string, BitLockerOptions, string, string]>([
    ['XTS 256', { method: 'xts256' }, PASSWORD, 'password'],
    ['CBC 128, 복구 키', { method: 'cbc128' }, RECOVERY, 'recovery'],
    ['이동식 드라이브 (To Go)', { toGo: true }, PASSWORD, 'password'],
    ['보호가 일시 중지됨: 키 없이', { clearKey: true }, '', 'clear'],
  ])('%s', (_, options, secret, by) => {
    // 파티션 표가 없는 볼륨 이미지
    const volume = plain.subarray(start, start + size);
    const { session, partitions } = disks.open([
      source(bitLocker(volume, options)),
    ]);
    expect(partitions).toMatchObject([{ index: 0, kind: 'BitLocker' }]);
    const { state, info } = disks.unlock(session, 0, secret);
    expect(state).toBe('open');
    expect(info!.partitions).toMatchObject([
      { index: 0, fs: 'fat12', label: 'ICETEST', unlocked: by },
    ]);
    expect(
      Buffer.from(disks.read(session, 0, '/readme.txt', 0, 8)).toString()
    ).toBe('ICE disk');
  });

  it('사용 중인 공간만 암호화한 볼륨: 아직 평문인 블록도 제대로 읽고, 삭제된 파일은 내용 불확실', () => {
    const locked = lock({ usedOnly: true });
    // 암호화한 것과 평문인 것이 정말 섞여 있음
    const same = Array.from({ length: size / 512 }, (_, i) => {
      const at = start + i * 512;
      return locked.compare(plain, at, at + 512, at, at + 512) === 0;
    });
    expect(same.filter(Boolean).length).toBeGreaterThan(200);
    expect(same.filter((v) => !v).length).toBeGreaterThan(200);

    const { session } = disks.open([source(locked)]);
    const { state, info } = disks.unlock(session, 1, PASSWORD);
    expect(state).toBe('open');
    expect(info!.partitions[0]).toMatchObject({ fs: 'fat12', mixed: true });
    const whole = new Uint8Array(plain.length);
    disks.raw(session, 0, whole);
    expect(sha(whole)).toBe(sha(plain));
    // 섹터 하나, 블록의 경계에 걸친 읽기도
    for (const [at, length] of [
      [start + 8192 + 65_536 - 100, 200],
      [start + 8000, 700],
    ]) {
      const part = new Uint8Array(length);
      disks.raw(session, at, part);
      expect(sha(part)).toBe(sha(plain.subarray(at, at + length)));
    }
    const files = all(session).filter((e) => !e.dir);
    expect(files.filter((e) => e.doubt === 'mixed')).toMatchObject([
      { name: '_LD.TXT', deleted: true },
    ]);
  });

  it('암호화되지 않은 자리가 있으면 볼륨에 적혀 있지 않아도 알림', () => {
    const locked = lock();
    // 비어 있던 자리를 SSD가 비운 것처럼 0으로
    let gaps = 0;
    for (let at = start + 1_000_000; at < start + size - 400_000; at += 512)
      if (plain.subarray(at, at + 512).every((v) => !v)) {
        locked.fill(0, at, at + 512);
        gaps++;
      }
    expect(gaps).toBeGreaterThan(100);
    const { session } = disks.open([source(locked)]);
    const { info } = disks.unlock(session, 1, PASSWORD);
    expect(info!.partitions[0].mixed).toBe(true);
  });

  it('어디가 평문인지 알 수 없는 볼륨은 키가 맞아도 열지 않음', () => {
    for (const [options, state] of [
      [{ usedOnly: 'broken' }, 'usedOnly'],
      [{ state: 5 }, 'busy'],
    ] as const) {
      const { session } = disks.open([source(lock(options))]);
      expect(disks.unlock(session, 1, PASSWORD)).toEqual({ state });
      expect(disks.unlock(session, 1, '')).toEqual({ state });
    }
    // 이동식 드라이브도 겉의 FAT32로 보이지 않고 이유를 알림
    const volume = plain.subarray(start, start + size);
    const { session, partitions } = disks.open([
      source(bitLocker(volume, { toGo: true, usedOnly: true })),
    ]);
    expect(partitions).toMatchObject([{ index: 0, kind: 'BitLocker' }]);
    expect(disks.unlock(session, 0, PASSWORD)).toEqual({ state: 'usedOnly' });
  });

  it('같은 볼륨을 거듭 풀어도 그대로 열림', () => {
    const secret = { partition: 1, secret: PASSWORD };
    const { session, partitions } = disks.open(
      [source(lock())],
      [secret, secret]
    );
    expect(partitions[0]).toMatchObject({ fs: 'fat12', unlocked: 'password' });
    expect(disks.unlock(session, 1, '').state).toBe('open');
  });

  it('다시 열 때와, 이미지를 읽지 못했다가 이어질 때도 풀린 채로', () => {
    let gone = false;
    const { session, partitions } = disks.open(
      [source(lock(), () => gone)],
      [{ partition: 1, secret: PASSWORD }]
    );
    expect(partitions[0]).toMatchObject({ fs: 'fat12', unlocked: 'password' });
    gone = true;
    expect(() =>
      disks.raw(session, 2_000_000, new Uint8Array(200_000))
    ).toThrow();
    gone = false;
    expect(
      Buffer.from(disks.read(session, 1, '/readme.txt', 0, 8)).toString()
    ).toBe('ICE disk');
  });

  it('잠기지 않은 파티션이나 망가진 메타데이터', () => {
    const { session } = disks.open([source(plain)]);
    expect(() => disks.unlock(session, 1, PASSWORD)).toThrow();
    const broken = lock();
    const at = Number(broken.readBigUInt64LE(start + 176));
    for (const i of [0, 1, 2]) {
      const meta = start + Number(broken.readBigUInt64LE(start + 176 + 8 * i));
      broken.fill(0xff, meta + 112, meta + 400);
    }
    expect(at).toBeGreaterThan(0);
    const { session: bad } = disks.open([source(broken)]);
    expect(disks.unlock(bad, 1, PASSWORD).state).not.toBe('open');
  });
});
