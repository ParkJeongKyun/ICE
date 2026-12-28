/**
 * 시험용 BitLocker 볼륨: 평문 볼륨을 Node의 암호 함수로 직접 암호화함 (엔진과 따로 만들어 서로 맞는지 봄)
 * 구조: https://github.com/libyal/libbde 의 BDE 형식 문서. 만든 것은 libbde와 cryptsetup으로도 열어 확인함
 */
import { createCipheriv, createHash } from 'node:crypto';
import { crc32 } from 'node:zlib';

export const PASSWORD = '비밀번호-ICE';
/** 여덟 묶음 모두 11의 배수 */
export const RECOVERY =
  '111111-222222-333333-444444-555555-666666-000011-720885';
/** 복구 키를 찾는 번호 */
export const RECOVERY_ID = '0C0B0A09-0E0D-100F-1112-131415161718';

const SECTOR = 512;
const META = 64 << 10;
const HEAD = 8 << 10;
const FULL = Buffer.from('3bd66749292ed84a8399f6a339e3d001', 'hex');
const USED_ONLY = Buffer.from('3b4da89280dd0e4d9e4eb1e3284eaed8', 'hex');
const METHODS = {
  xts128: { id: 0x8004, cipher: 'aes-128-xts', key: 32 },
  xts256: { id: 0x8005, cipher: 'aes-256-xts', key: 64 },
  cbc128: { id: 0x8002, cipher: 'aes-128-cbc', key: 16 },
} as const;

const u16 = (...v: number[]) => {
  const b = Buffer.alloc(v.length * 2);
  v.forEach((x, i) => b.writeUInt16LE(x, i * 2));
  return b;
};
const u32 = (...v: number[]) => {
  const b = Buffer.alloc(v.length * 4);
  v.forEach((x, i) => b.writeUInt32LE(x, i * 4));
  return b;
};
const u64 = (...v: number[]) => {
  const b = Buffer.alloc(v.length * 8);
  v.forEach((x, i) => b.writeBigUInt64LE(BigInt(x), i * 8));
  return b;
};
/** 시험이라 늘 같은 값 */
const bytes = (seed: string, length: number) =>
  Buffer.concat(
    Array.from({ length: Math.ceil(length / 32) }, (_, i) => sha(seed + i))
  ).subarray(0, length);
const sha = (b: Buffer | string) => createHash('sha256').update(b).digest();
const entry = (type: number, value: number, ...data: Buffer[]) => {
  const body = Buffer.concat(data);
  return Buffer.concat([u16(8 + body.length, type, value, 1), body]);
};

/** 암호를 늘린 키: SHA-256을 2^20번 */
function stretch(hash: Buffer, salt: Buffer) {
  const state = Buffer.concat([Buffer.alloc(32), hash, salt, u64(0)]);
  for (let i = 0; i < 1 << 20; i++) {
    state.writeUInt32LE(i, 80);
    sha(state).copy(state, 0);
  }
  return Buffer.from(state.subarray(0, 32));
}

/** 키로 감싼 키 */
function wrap(key: Buffer, method: number, inner: Buffer, counter: number) {
  const nonce = Buffer.concat([u64(132_500_000_000_000_000), u32(counter)]);
  const c = createCipheriv('aes-256-ccm', key, nonce, { authTagLength: 16 });
  const plain = entry(0, 1, u32(method), inner);
  const data = Buffer.concat([c.update(plain), c.final()]);
  return Buffer.concat([nonce, c.getAuthTag(), data]);
}

export interface BitLockerOptions {
  method?: keyof typeof METHODS;
  /** 이동식 드라이브 (겉이 FAT32처럼 보임) */
  toGo?: boolean;
  /** 보호가 일시 중지됨 (키가 이미지 안에 그대로 있음) */
  clearKey?: boolean;
  /**
   * 쓰는 곳만 암호화함: 빈 블록은 평문 그대로이고(표에는 암호화한 것으로 적힘), 아직 암호화하지 않은 블록은 표에 0으로 적힘
   * broken: 블록마다 암호화했는지 적은 표가 망가짐
   */
  usedOnly?: boolean | 'broken';
  /** 4: 모두 암호화됨, 그 밖: 암호화하거나 푸는 도중 */
  state?: number;
}

let keys: { password: Buffer; recovery: Buffer } | undefined;
const SALT = bytes('salt', 16);
/** 키를 늘리는 데 오래 걸리므로 한 번만 */
function stretched() {
  const recovery = Buffer.concat(
    RECOVERY.split('-').map((part) => u16(Number(part) / 11))
  );
  return (keys ??= {
    password: stretch(sha(sha(Buffer.from(PASSWORD, 'utf16le'))), SALT),
    recovery: stretch(sha(recovery), SALT),
  });
}

/** 0으로 채워진(파일시스템이 쓰지 않는) 자리를 뒤에서부터 찾음 */
function room(plain: Buffer, sizes: number[]) {
  let end = plain.length;
  return sizes.map((size) => {
    for (let at = end - size; at >= HEAD; at -= 4096) {
      at -= at % 4096;
      if (plain.subarray(at, at + size).every((v) => !v)) {
        end = at;
        return at;
      }
    }
    throw new Error('no free room for BitLocker metadata');
  });
}

const BLOCK = 64 << 10;
/** 사용 중인 공간만 암호화한 볼륨의 표(FVE-EOW): 구간 둘, 구간마다 표와 기록 두 벌 */
function blockMaps(
  plain: Buffer,
  out: Buffer,
  [d1, d2, map1, map2, log1, log2]: number[],
  broken: boolean
) {
  const sealed = (parts: Buffer[], size: number, at: number) => {
    const b = Buffer.alloc(size);
    Buffer.concat(parts).copy(b);
    b.writeUInt32LE(crc32(b), at);
    return b;
  };
  const middle = HEAD + 10 * BLOCK;
  const maps = [
    [map1, log1, HEAD, middle - HEAD],
    [map2, log2, middle, plain.length - middle],
  ];
  // 표는 블록을 모두 적은 뒤에 (표가 든 블록이 덮지 않게)
  const tables = maps.map(([at, log, start, size], index) => {
    const blocks = Math.ceil(size / BLOCK);
    const bits = Buffer.alloc(32);
    for (let i = 0; i < blocks; i++) {
      const from = start + i * BLOCK;
      const block = plain.subarray(from, Math.min(from + BLOCK, start + size));
      const used = block.some(Boolean);
      // 쓰는 블록은 셋에 하나꼴로 아직 평문
      const waiting = used && i % 3 === 1;
      if (!waiting) bits[i >> 3] |= 1 << (i & 7);
      if (!used || waiting) block.copy(out, from);
    }
    const record = (sequence: number, map: Buffer) =>
      sealed(
        [
          Buffer.from('FVE-EOWBR\0'),
          u16(36),
          u32(512, blocks),
          u64(sequence),
          u32(0, 0),
          map,
        ],
        512,
        32
      );
    // 앞의 것이 옛것
    const table = Buffer.concat([
      sealed(
        [
          Buffer.from('FVE-EOWBM\0'),
          u16(60),
          u32(1536, index),
          u64(start, size, log),
          u32(512, 1024, 512, 0),
        ],
        512,
        56
      ),
      record(4, Buffer.alloc(32)),
      record(5, bits),
    ]);
    return { at, log, table };
  });
  for (const { at, log, table } of tables) {
    table.copy(out, at);
    out.fill(0x5a, log, log + 4096);
  }
  const top = sealed(
    [
      Buffer.from('FVE-EOW\0'),
      u16(56, 72),
      u32(512, 512, BLOCK, 4096, 512, 2, 0),
      u64(d1, d2, map1, map2),
    ],
    72,
    36
  );
  if (broken) top[56] ^= 1;
  top.copy(out, d1);
  top.copy(out, d2);
}

/** 평문 볼륨을 암호화한 볼륨 */
export function bitLocker(
  plain: Buffer,
  {
    method = 'xts128',
    toGo,
    clearKey,
    usedOnly,
    state = 4,
  }: BitLockerOptions = {}
): Buffer {
  const { id, cipher, key: length } = METHODS[method];
  const fvek = bytes('fvek', length);
  const vmk = bytes('vmk', 32);
  const cbc = cipher.endsWith('cbc');
  const encrypt = (at: number, data: Buffer) => {
    let iv = u64(cbc ? at : at / SECTOR, 0);
    if (cbc) {
      const ecb = createCipheriv('aes-128-ecb', fvek, null);
      iv = ecb.update(iv);
    }
    const c = createCipheriv(cipher, fvek, iv).setAutoPadding(false);
    return Buffer.concat([c.update(data), c.final()]);
  };
  const out = Buffer.alloc(plain.length);
  for (let at = 0; at < plain.length; at += SECTOR)
    encrypt(at, plain.subarray(at, at + SECTOR)).copy(out, at);
  const [m3, m2, m1, moved, ...eow] = room(plain, [
    META,
    META,
    META,
    HEAD,
    ...Array<number>(usedOnly ? 6 : 0).fill(4096),
  ]);
  if (usedOnly) blockMaps(plain, out, eow, usedOnly === 'broken');
  // 맨 앞은 다른 자리로 옮기고 그 자리에 맞춰 암호화함
  for (let at = 0; at < HEAD; at += SECTOR)
    encrypt(moved + at, plain.subarray(at, at + SECTOR)).copy(out, moved + at);

  const guid = (first: number) =>
    Buffer.from(Array.from({ length: 16 }, (_, i) => first + i));
  const protector = (
    name: Buffer,
    type: number,
    wrapped: Buffer,
    extra: Buffer = Buffer.alloc(0)
  ) => entry(2, 8, name, u64(0), u16(0, type), extra, entry(0, 5, wrapped));
  const salted = entry(0, 3, u32(0x1000), SALT);
  const list = clearKey
    ? [
        protector(
          guid(0x41),
          0,
          wrap(bytes('clear', 32), 0x2003, vmk, 1),
          entry(0, 1, u32(0x2002), bytes('clear', 32))
        ),
      ]
    : [
        protector(
          guid(0x21),
          0x2000,
          wrap(stretched().password, 0x2003, vmk, 2),
          salted
        ),
        protector(
          guid(9),
          0x0800,
          wrap(stretched().recovery, 0x2003, vmk, 3),
          salted
        ),
      ];
  const entries = Buffer.concat([
    ...list,
    entry(3, 5, wrap(vmk, id, fvek, 4)),
    entry(15, 15, u64(moved, HEAD)),
  ]);
  const size = 48 + entries.length;
  const meta = Buffer.concat([
    Buffer.from('-FVE-FS-'),
    u16((64 + size) >> 4, 2, state, state),
    u64(plain.length),
    u32(0, HEAD / SECTOR),
    u64(m1, m2, m3, moved),
    u32(size, 1, 48, size),
    guid(0x61),
    u32(5, id),
    u64(132_500_000_000_000_000),
    entries,
  ]);
  for (const at of [m1, m2, m3]) {
    out.fill(0, at, at + META);
    meta.copy(out, at);
  }

  const head = Buffer.alloc(HEAD);
  head.write('\xeb\x58\x90', 'latin1');
  head.write(toGo ? 'MSWIN4.1' : '-FVE-FS-', 3, 'latin1');
  u16(SECTOR).copy(head, 11);
  head[13] = 8;
  if (toGo) {
    // 겉의 FAT32 (BitLocker를 모르는 윈도우가 안내 파일을 보는 곳)
    u16(32).copy(head, 14);
    head[16] = 2;
    u32(plain.length / SECTOR, 512).copy(head, 32);
    u32(2).copy(head, 44);
  }
  head[21] = 0xf8;
  head.write('NO NAME    FAT32   ', 71, 'latin1');
  const at = toGo ? 424 : 160;
  (usedOnly ? USED_ONLY : FULL).copy(head, at);
  u64(m1, m2, m3, ...eow.slice(0, 2)).copy(head, at + 16);
  head.writeUInt16LE(0xaa55, 510);
  head.copy(out, 0);
  return out;
}

/** 디스크 이미지의 한 파티션만 암호화한 것으로 바꿈 */
export function lockPartition(
  disk: Buffer,
  start: number,
  size: number,
  options?: BitLockerOptions
): Buffer {
  const out = Buffer.from(disk);
  bitLocker(disk.subarray(start, start + size), options).copy(out, start);
  return out;
}
