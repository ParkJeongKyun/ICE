/** 빠른 포맷한 작은 exFAT: 빈 볼륨의 빈 자리에 옛 폴더(사진 → 파일)가 남아 있음 (클러스터 512바이트) */
const HEAP = 8; // 2번 클러스터의 섹터
const CLUSTERS = 400;
export const at = (cluster: number) => (HEAP + cluster - 2) * 512;

/** 파일 하나의 항목 묶음 (규격의 검사값까지) */
export function entry(
  name: string,
  first: number,
  size: number,
  {
    dir = false,
    valid = size,
    gone = false,
    pieces = false,
  }: {
    dir?: boolean;
    valid?: number;
    gone?: boolean;
    /** 조각나서 FAT을 따라가야 함 */
    pieces?: boolean;
  } = {}
) {
  const names = Math.ceil(name.length / 15);
  const b = Buffer.alloc(32 * (2 + names));
  b.set([0x85, 1 + names]);
  b.writeUInt16LE(dir ? 0x10 : 0x20, 4);
  const stamp = ((((2024 - 1980) << 9) | (5 << 5) | 1) << 16) | (12 << 11);
  for (const offset of [8, 12, 16]) b.writeUInt32LE(stamp >>> 0, offset);
  b.set([0xc0, pieces ? 1 : 3, 0, name.length], 32);
  b.writeBigUInt64LE(BigInt(valid), 40);
  b.writeUInt32LE(first, 52);
  b.writeBigUInt64LE(BigInt(size), 56);
  for (let i = 0; i < names; i++) {
    b[64 + 32 * i] = 0xc1;
    b.write(name.slice(15 * i, 15 * (i + 1)), 66 + 32 * i, 'utf16le');
  }
  let sum = 0;
  b.forEach((byte, i) => {
    if (i !== 2 && i !== 3) sum = (((sum << 15) | (sum >>> 1)) + byte) & 0xffff;
  });
  b.writeUInt16LE(sum, 2);
  // 지우면 종류의 맨 위 비트만 꺼짐
  if (gone) for (let i = 0; i < b.length; i += 32) b[i] &= 0x7f;
  return b;
}

/** 빈 볼륨 (비트맵은 2번, 맨 위 폴더는 3번 클러스터) */
export function emptyExfat() {
  const image = Buffer.alloc((HEAP + CLUSTERS) * 512);
  image.write('\xEB\x76\x90EXFAT   ', 'latin1');
  image.writeBigUInt64LE(BigInt(HEAP + CLUSTERS), 72);
  [1, 4, HEAP, CLUSTERS, 3].forEach((n, i) =>
    image.writeUInt32LE(n, 80 + 4 * i)
  );
  image.set([9, 0, 1], 108);
  image.set([0x55, 0xaa], 510);
  for (const c of [2, 3]) image.writeUInt32LE(0xffffffff, 512 + 4 * c);
  image[at(2)] = 0b11; // 비트맵과 맨 위 폴더만 쓰는 중
  image[at(3)] = 0x81;
  image.writeUInt32LE(2, at(3) + 20);
  image.writeBigUInt64LE(BigInt(CLUSTERS / 8), at(3) + 24);
  return image;
}

export function formattedExfat(photo: Buffer) {
  const image = emptyExfat();
  image.set(entry('여행 사진', 11, 512, { dir: true }), at(10));
  image.set(
    Buffer.concat([
      entry('바다.jpg', 20, photo.length),
      entry('산.jpg', 40, photo.length),
    ]),
    at(11)
  );
  image.set(photo, at(20));
  image.set(photo, at(40));
  return { name: 'exfat.img', mimeType: '', buffer: image };
}
