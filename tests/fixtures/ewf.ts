/** 디스크를 압축하지 않은 E01로 (머리 부분은 ntfs.E01의 것) */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export const CHUNK = 32 << 10;
/** 압축하지 않은 조각은 뒤에 검사값이 붙음 */
const STORED = CHUNK + 4;
const FIRST = 76;

function adler32(b: Buffer) {
  let low = 1;
  let high = 0;
  for (const v of b) {
    low = (low + v) % 65521;
    high = (high + low) % 65521;
  }
  return high * 65536 + low;
}
const sealed = (b: Buffer) => {
  const sum = Buffer.alloc(4);
  sum.writeUInt32LE(adler32(b));
  return Buffer.concat([b, sum]);
};

/** at: 디스크의 자리가 E01 파일의 어디에 있는지 (손상된 E01을 만들 때) */
export function toEwf(disk: Buffer): {
  bytes: Buffer;
  at: (offset: number) => number;
} {
  const head = readFileSync(join(__dirname, 'ntfs.E01'));
  const start = head.indexOf(Buffer.from('volume\0\0\0\0\0\0\0\0\0\0'));
  const chunks = Array.from(
    { length: Math.ceil(disk.length / CHUNK) },
    (_, i) => sealed(disk.subarray(i * CHUNK, (i + 1) * CHUNK))
  );
  const volume = Buffer.from(head.subarray(start + 76, start + 1128 - 4));
  volume.writeUInt32LE(chunks.length, 4);
  volume.writeUInt32LE(CHUNK / 512, 8);
  volume.writeUInt32LE(512, 12);
  volume.writeBigUInt64LE(BigInt(disk.length / 512), 16);

  const parts: Buffer[] = [head.subarray(0, start)];
  let end = start;
  const section = (name: string, data: Buffer) => {
    const d = Buffer.alloc(72);
    d.write(name, 'latin1');
    const last = name === 'done';
    const size = last ? 0 : 76 + data.length;
    d.writeBigUInt64LE(BigInt(end + size), 16);
    d.writeBigUInt64LE(BigInt(size), 24);
    parts.push(sealed(d), data);
    end += 76 + data.length;
  };
  section('volume', sealed(volume));
  const sectors = end;
  section('sectors', Buffer.concat(chunks));
  const table = Buffer.alloc(20);
  table.writeUInt32LE(chunks.length);
  table.writeBigUInt64LE(BigInt(sectors), 8);
  const entries = Buffer.alloc(chunks.length * 4);
  chunks.forEach((_, i) => entries.writeUInt32LE(FIRST + i * STORED, i * 4));
  const tables = Buffer.concat([sealed(table), sealed(entries)]);
  section('table', tables);
  section('table2', tables);
  section('done', Buffer.alloc(0));
  return {
    bytes: Buffer.concat(parts),
    at: (offset) =>
      sectors + FIRST + Math.floor(offset / CHUNK) * STORED + (offset % CHUNK),
  };
}
