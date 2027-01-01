/** 시험용 ZIP 만들기: 이름의 바이트, 시각, 헤더의 값을 마음대로 (보통의 도구로는 만들 수 없는 것들) */
import { crc32, deflateRawSync } from 'node:zlib';

export interface ZipItem {
  name: string | Buffer;
  data?: string | Buffer;
  /** 0: 그대로, 8: Deflate, 나머지는 번호만 (내용은 그대로) */
  method?: number;
  flag?: number;
  extra?: Buffer;
  /** DOS 날짜와 시각 */
  date?: number;
  time?: number;
  /** 목록에 거짓으로 적을 값 */
  crc?: number;
  size?: number;
  /** 파일 앞의 헤더에만 적을 이름 */
  localName?: string;
  /** 목록에서 뺌 */
  unlisted?: boolean;
}

const u16 = (...n: number[]) => {
  const b = Buffer.alloc(n.length * 2);
  n.forEach((v, i) => b.writeUInt16LE(v, i * 2));
  return b;
};
const u32 = (...n: number[]) => {
  const b = Buffer.alloc(n.length * 4);
  n.forEach((v, i) => b.writeUInt32LE(v, i * 4));
  return b;
};
export const dosDate = (y: number, m: number, d: number) =>
  ((y - 1980) << 9) | (m << 5) | d;
export const dosTime = (h: number, m: number, s: number) =>
  (h << 11) | (m << 5) | (s >> 1);

/** NTFS 시각 추가 필드 (유닉스 밀리초) */
export function ntfsTimes(modified: number, accessed: number, created: number) {
  const times = Buffer.alloc(24);
  [modified, accessed, created].forEach((ms, i) =>
    times.writeBigUInt64LE(
      ms ? BigInt(ms + 11_644_473_600_000) * 10_000n : 0n,
      i * 8
    )
  );
  return Buffer.concat([u16(0x000a, 32), u32(0), u16(1, 24), times]);
}
/** 확장 시각 추가 필드 (유닉스 초) */
export const unixTime = (seconds: number) =>
  Buffer.concat([u16(0x5455, 5), Buffer.from([1]), u32(seconds)]);

export function makeZip(
  items: ZipItem[],
  { before = '', after = '' }: { before?: string; after?: string } = {}
): Buffer {
  const body: Buffer[] = [];
  const list: Buffer[] = [];
  let offset = 0;
  let listed = 0;
  for (const it of items) {
    const name = Buffer.from(it.name as string);
    const data = Buffer.from((it.data ?? '') as string);
    const { method = 8, flag = 0, extra = Buffer.alloc(0) } = it;
    const packed = method === 8 ? deflateRawSync(data) : data;
    const meta = Buffer.concat([
      u16(
        20,
        flag,
        method,
        it.time ?? dosTime(12, 34, 56),
        it.date ?? dosDate(2026, 7, 15)
      ),
      u32(it.crc ?? crc32(data), packed.length, it.size ?? data.length),
    ]);
    const localName = it.localName ? Buffer.from(it.localName) : name;
    const local = Buffer.concat([
      u32(0x04034b50),
      meta,
      u16(localName.length, extra.length),
      localName,
      extra,
      packed,
    ]);
    if (!it.unlisted) {
      listed++;
      list.push(
        u32(0x02014b50),
        u16(20),
        meta,
        u16(name.length, extra.length, 0, 0, 0),
        u32(0, offset),
        name,
        extra
      );
    }
    body.push(local);
    offset += local.length;
  }
  const directory = Buffer.concat(list);
  return Buffer.concat([
    Buffer.from(before),
    ...body,
    directory,
    u32(0x06054b50),
    u16(0, 0, listed, listed),
    u32(directory.length, offset),
    u16(0),
    Buffer.from(after),
  ]);
}
