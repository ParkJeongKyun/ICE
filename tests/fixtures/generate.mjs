/**
 * E2E 테스트용 샘플 파일 생성 (결과 파일은 커밋되어 있으므로 바꿀 때만 실행)
 *   node tests/fixtures/generate.mjs
 *
 * - sample.jpg: EXIF(Make/Model/DateTime)가 들어간 JPEG
 * - sample-gps.jpg: 위 EXIF에 GPS 좌표(서울시청 근처)를 더한 JPEG (지도·주소 테스트용)
 * - sample.png: tEXt 청크(Comment)가 들어간 PNG
 */
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { crc32 } from 'node:zlib';
import { chromium } from '@playwright/test';

// 테스트(tests/e2e/helpers.ts)도 같은 값을 읽어 화면에 표시되는지 확인
import values from './values.json' with { type: 'json' };

const DIR = dirname(fileURLToPath(import.meta.url));

/** 브라우저 canvas로 실제 디코딩 가능한 작은 이미지를 만든다 */
async function renderImages() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const result = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(0, 0, 32, 32);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(8, 8, 16, 16);
    return {
      jpeg: canvas.toDataURL('image/jpeg', 0.9),
      png: canvas.toDataURL('image/png'),
    };
  });
  await browser.close();
  const decode = (url) => Buffer.from(url.split(',')[1], 'base64');
  return { jpeg: decode(result.jpeg), png: decode(result.png) };
}

/** IFD0에 ASCII 태그만 담은 리틀엔디언 TIFF/EXIF 블록 */
function buildExif(tags) {
  const entries = tags.map(([tag, value]) => ({
    tag,
    data: Buffer.from(`${value}\0`, 'ascii'),
  }));
  const ifdSize = 2 + entries.length * 12 + 4;
  let dataOffset = 8 + ifdSize;

  const ifd = Buffer.alloc(ifdSize);
  ifd.writeUInt16LE(entries.length, 0);
  const extraData = [];
  entries.forEach(({ tag, data }, i) => {
    const pos = 2 + i * 12;
    ifd.writeUInt16LE(tag, pos);
    ifd.writeUInt16LE(2, pos + 2); // ASCII
    ifd.writeUInt32LE(data.length, pos + 4);
    if (data.length <= 4) {
      data.copy(ifd, pos + 8);
    } else {
      ifd.writeUInt32LE(dataOffset, pos + 8);
      extraData.push(data);
      dataOffset += data.length;
    }
  });

  const tiffHeader = Buffer.from([0x49, 0x49, 0x2a, 0x00, 8, 0, 0, 0]);
  return Buffer.concat([
    Buffer.from('Exif\0\0', 'ascii'),
    tiffHeader,
    ifd,
    ...extraData,
  ]);
}

/**
 * IFD 하나 (항목 + 4바이트에 안 들어가는 값)를 TIFF 시작 기준 start 위치에 놓을 바이트로
 * entries: [{ tag, type (2 ASCII · 4 LONG · 5 RATIONAL), count, data }], 태그 번호 순이어야 함
 */
function writeIfd(entries, start) {
  const ifd = Buffer.alloc(2 + entries.length * 12 + 4);
  let dataOffset = start + ifd.length;
  const extraData = [];
  ifd.writeUInt16LE(entries.length, 0);
  entries.forEach(({ tag, type, count, data }, i) => {
    const pos = 2 + i * 12;
    ifd.writeUInt16LE(tag, pos);
    ifd.writeUInt16LE(type, pos + 2);
    ifd.writeUInt32LE(count, pos + 4);
    if (data.length <= 4) {
      data.copy(ifd, pos + 8);
    } else {
      ifd.writeUInt32LE(dataOffset, pos + 8);
      extraData.push(data);
      dataOffset += data.length;
    }
  });
  return Buffer.concat([ifd, ...extraData]);
}

const ascii = (tag, value) => {
  const data = Buffer.from(`${value}\0`, 'ascii');
  return { tag, type: 2, count: data.length, data };
};
const long = (tag, value) => {
  const data = Buffer.alloc(4);
  data.writeUInt32LE(value, 0);
  return { tag, type: 4, count: 1, data };
};
/** 도·분·초 (각각 [분자, 분모]) → RATIONAL 3개 */
const dms = (tag, parts) => {
  const data = Buffer.alloc(parts.length * 8);
  parts.forEach(([num, den], i) => {
    data.writeUInt32LE(num, i * 8);
    data.writeUInt32LE(den, i * 8 + 4);
  });
  return { tag, type: 5, count: parts.length, data };
};

/** IFD0 (ASCII 태그 + GPS IFD 위치) 뒤에 GPS IFD를 붙인 EXIF 블록 */
function buildExifWithGps(tags, gps) {
  const ifd0Entries = (gpsOffset) => [
    ...tags.map(([tag, value]) => ascii(tag, value)),
    long(0x8825, gpsOffset),
  ];
  // IFD0 길이는 GPS 위치 값과 상관없으므로 먼저 재서 GPS IFD 자리를 정함
  const gpsOffset = 8 + writeIfd(ifd0Entries(0), 8).length;
  const ifd0 = writeIfd(ifd0Entries(gpsOffset), 8);
  const gpsIfd = writeIfd(
    [
      ascii(0x0001, gps.latRef),
      dms(0x0002, gps.lat),
      ascii(0x0003, gps.lngRef),
      dms(0x0004, gps.lng),
    ],
    gpsOffset
  );
  const tiffHeader = Buffer.from([0x49, 0x49, 0x2a, 0x00, 8, 0, 0, 0]);
  return Buffer.concat([
    Buffer.from('Exif\0\0', 'ascii'),
    tiffHeader,
    ifd0,
    gpsIfd,
  ]);
}

function insertExif(jpeg, exif) {
  const app1 = Buffer.alloc(4);
  app1.writeUInt16BE(0xffe1, 0);
  app1.writeUInt16BE(exif.length + 2, 2);
  // SOI(FFD8) 바로 뒤에 APP1 삽입
  return Buffer.concat([jpeg.subarray(0, 2), app1, exif, jpeg.subarray(2)]);
}

function insertTextChunk(png, keyword, text) {
  const body = Buffer.concat([
    Buffer.from('tEXt', 'ascii'),
    Buffer.from(`${keyword}\0${text}`, 'latin1'),
  ]);
  const chunk = Buffer.alloc(4 + body.length + 4);
  chunk.writeUInt32BE(body.length - 4, 0);
  body.copy(chunk, 4);
  chunk.writeUInt32BE(crc32(body), 4 + body.length);
  // IEND 청크(마지막 12바이트) 앞에 삽입
  const iend = png.length - 12;
  return Buffer.concat([png.subarray(0, iend), chunk, png.subarray(iend)]);
}

const { jpeg, png } = await renderImages();

writeFileSync(
  join(DIR, 'sample.jpg'),
  insertExif(
    jpeg,
    buildExif([
      [0x010f, values.exifMake],
      [0x0110, values.exifModel],
      [0x0132, values.exifDateTime],
    ])
  )
);
// 37°33'59.4"N 126°58'40.8"E = 37.5665, 126.978
writeFileSync(
  join(DIR, 'sample-gps.jpg'),
  insertExif(
    jpeg,
    buildExifWithGps(
      [
        [0x010f, values.exifMake],
        [0x0110, values.exifModel],
        [0x0132, values.exifDateTime],
      ],
      {
        latRef: 'N',
        lat: [
          [37, 1],
          [33, 1],
          [594, 10],
        ],
        lngRef: 'E',
        lng: [
          [126, 1],
          [58, 1],
          [408, 10],
        ],
      }
    )
  )
);
writeFileSync(
  join(DIR, 'sample.png'),
  insertTextChunk(png, values.pngTextKeyword, values.pngText)
);
console.log('fixtures written to', DIR);
