/** 시험용 사진: EXIF의 회전 정보와 썸네일을 마음대로, 여러 쪽 TIFF */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { crc32, deflateSync } from 'node:zlib';

const sample = readFileSync(join(__dirname, 'sample.jpg'));
/** EXIF(APP1)를 뺀 사진 */
export const plainJpeg = (() => {
  const parts = [sample.subarray(0, 2)];
  let at = 2;
  while (sample[at + 1] !== 0xda) {
    const end = at + 2 + sample.readUInt16BE(at + 2);
    if (sample[at + 1] !== 0xe1) parts.push(sample.subarray(at, end));
    at = end;
  }
  return Buffer.concat([...parts, sample.subarray(at)]);
})();

/** [태그, 종류(3: 2바이트, 4: 4바이트), 값]들을 IFD 하나로 */
function ifd(tags: [id: number, type: 3 | 4, value: number][], next: number) {
  const b = Buffer.alloc(2 + tags.length * 12 + 4);
  b.writeUInt16LE(tags.length, 0);
  tags.forEach(([id, type, value], i) => {
    const at = 2 + i * 12;
    b.writeUInt16LE(id, at);
    b.writeUInt16LE(type, at + 2);
    b.writeUInt32LE(1, at + 4);
    if (type === 3) b.writeUInt16LE(value, at + 8);
    else b.writeUInt32LE(value, at + 8);
  });
  b.writeUInt32LE(next, b.length - 4);
  return b;
}
const HEADER = Buffer.from([0x49, 0x49, 42, 0, 8, 0, 0, 0]);

/** 회전 정보와, 있으면 썸네일을 적은 JPEG */
export function photo(orientation: number, thumbnail?: Buffer) {
  const first = 8 + 2 + 12 + 4;
  const data = first + 2 + 3 * 12 + 4;
  const tiff = Buffer.concat([
    HEADER,
    ifd([[0x0112, 3, orientation]], thumbnail ? first : 0),
    ...(thumbnail
      ? [
          ifd(
            [
              [0x0103, 3, 6],
              [0x0201, 4, data],
              [0x0202, 4, thumbnail.length],
            ],
            0
          ),
          thumbnail,
        ]
      : []),
  ]);
  const app1 = Buffer.concat([
    Buffer.from([0xff, 0xe1, 0, 0]),
    Buffer.from('Exif\0\0'),
    tiff,
  ]);
  app1.writeUInt16BE(app1.length - 2, 2);
  return Buffer.concat([plainJpeg.subarray(0, 2), app1, plainJpeg.subarray(2)]);
}

/** 압축하지 않은 회색 TIFF, 쪽마다 같은 크기 */
export function tiff(width: number, height: number, pages: number) {
  const out: Buffer[] = [HEADER];
  let at = 8;
  const size = 2 + 9 * 12 + 4;
  for (let i = 0; i < pages; i++) {
    const pixels = at + size;
    const next = pixels + width * height;
    out.push(
      ifd(
        [
          [0x0100, 4, width],
          [0x0101, 4, height],
          [0x0102, 3, 8],
          [0x0103, 3, 1],
          [0x0106, 3, 1],
          [0x0111, 4, pixels],
          [0x0115, 3, 1],
          [0x0116, 4, height],
          [0x0117, 4, width * height],
        ],
        i + 1 < pages ? next : 0
      ),
      Buffer.alloc(width * height, 120)
    );
    at = next;
  }
  return Buffer.concat(out);
}

/** 무늬가 있는 PNG (잘라도 앞부분이 그려질 만큼 큼) */
export function noisePng(width: number, height: number) {
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const b = Buffer.alloc(body.length + 8);
    b.writeUInt32BE(data.length, 0);
    body.copy(b, 4);
    b.writeUInt32BE(crc32(body), body.length + 4);
    return b;
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(width, 0);
  head.writeUInt32BE(height, 4);
  head.set([8, 2], 8); // 8비트 RGB
  const row = width * 3 + 1;
  const pixels = Buffer.alloc(row * height).map((_, i) =>
    i % row === 0 ? 0 : 128 + ((i * 7919) % 101)
  );
  return Buffer.concat([
    Buffer.from('\x89PNG\r\n\x1a\n', 'latin1'),
    chunk('IHDR', head),
    chunk('IDAT', deflateSync(pixels, { level: 0 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}
