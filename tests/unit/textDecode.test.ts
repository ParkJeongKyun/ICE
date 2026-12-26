/** 파일을 글로 보기: 변환이 표준(TextDecoder)과 같고, 글자의 바이트 위치가 맞음 */
import { describe, expect, it } from 'vitest';
import { decodeText, detectText, type TextEncoding } from '@/utils/textDecode';

const LABEL: Record<TextEncoding, string> = {
  'utf-8': 'utf-8',
  'utf-16le': 'utf-16le',
  'utf-16be': 'utf-16be',
  cp949: 'euc-kr',
  'windows-1252': 'windows-1252',
};
const standard = (b: Uint8Array, e: TextEncoding) =>
  new TextDecoder(LABEL[e], { ignoreBOM: true }).decode(b);
const utf8 = (s: string) => new TextEncoder().encode(s);
const utf16 = (s: string, little = true) => {
  const b = new Uint8Array(s.length * 2);
  const view = new DataView(b.buffer);
  for (let i = 0; i < s.length; i++)
    view.setUint16(i * 2, s.charCodeAt(i), little);
  return b;
};
/** "안녕하세요 한글" + 줄 바꿈 (CP949) */
const CP949 = Uint8Array.from([
  0xbe, 0xc8, 0xb3, 0xe7, 0xc7, 0xcf, 0xbc, 0xbc, 0xbf, 0xe4, 0x20, 0xc7, 0xd1,
  0xb1, 0xdb, 0x0a,
]);

// 늘 같은 난수
const random = (seed: number) => () =>
  (seed = (seed * 1103515245 + 12345) & 0x7fffffff) >> 8;

describe('변환', () => {
  // 깨진 바이트까지 표준과 같은지는 브라우저에서 견줌 (tests/e2e/textView.spec.ts, Node의 변환기는 표준과 다른 곳이 있음)
  it('글자의 자리: 그 바이트만 다시 읽으면 같은 글자', () => {
    const text = 'aé한😀\r\nz글';
    for (const [b, encoding] of [
      [utf8(text), 'utf-8'],
      [utf16(text), 'utf-16le'],
      [utf16(text, false), 'utf-16be'],
      [CP949, 'cp949'],
    ] as const) {
      const d = decodeText(b, encoding);
      for (let i = 0; i < d.text.length; i++) {
        const point = String.fromCodePoint(d.text.codePointAt(i)!);
        if (/[\uDC00-\uDFFF]/.test(d.text[i])) continue;
        const end = d.offsets[i + point.length];
        expect(standard(b.subarray(d.offsets[i], end), encoding)).toBe(point);
      }
    }
  });
});

describe('글인지 알아보기', () => {
  const korean = '사건 기록: 2026년 1월 15일에 확인함\r\n';
  it.each([
    ['영문', utf8('hello\nworld'), 'utf-8'],
    ['UTF-8 한글', utf8(korean), 'utf-8'],
    ['UTF-8 표시', Uint8Array.from([0xef, 0xbb, 0xbf, 0x41]), 'utf-8'],
    ['CP949 한글', CP949, 'cp949'],
    ['띄어쓰기 없는 짧은 CP949', CP949.subarray(0, 10), 'cp949'],
    ['UTF-16 표시', utf16('\uFEFF' + korean), 'utf-16le'],
    ['UTF-16 표시 없음', utf16(korean), 'utf-16le'],
    ['UTF-16BE', utf16('\uFEFF' + korean, false), 'utf-16be'],
    [
      '서유럽 글',
      Uint8Array.from('Le caf\xe9 \xe0 la carte', (c) => c.charCodeAt(0)),
      'windows-1252',
    ],
    [
      '원래 글에 U+FFFD가 있는 UTF-8',
      utf8('[INFO] user 홍길동 \uFFFD logged in, some more text\n'),
      'utf-8',
    ],
    ['한자 UTF-16 표시', utf16('\uFEFF中文檔案內容測試'), 'utf-16le'],
    [
      '러시아어 UTF-16BE 표시',
      utf16('\uFEFFПривет, это текст\n', false),
      'utf-16be',
    ],
    [
      '뒤가 0으로 채워진 글',
      Uint8Array.from([...utf8('ICE disk\n'), ...new Array(4000).fill(0)]),
      'utf-8',
    ],
  ])('%s', (_, bytes, expected) => {
    expect(detectText(bytes)).toBe(expected);
  });

  it('글이 아닌 것: 빈 파일, 0만 있음, 그림·실행 파일의 앞부분, 난수', () => {
    const next = random(3);
    for (const b of [
      [],
      new Array(512).fill(0),
      [0xff, 0xd8, 0xff, 0xe0, 0, 0x10, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0],
      // FF FE로 시작하지만 글이 아님
      [0xff, 0xfe, ...Array.from({ length: 400 }, () => next() % 256)],
      [0x4d, 0x5a, 0x90, 0, 3, 0, 0, 0, 4, 0, 0, 0, 0xff, 0xff, 0, 0],
      Array.from({ length: 4096 }, () => next() % 256),
    ])
      expect(detectText(Uint8Array.from(b))).toBeNull();
  });

  it('앞부분만 읽어 마지막 글자가 잘려도 알아봄', () => {
    const b = utf8('한글'.repeat(50));
    expect(detectText(b.subarray(0, 100), false)).toBe('utf-8');
    expect(detectText(CP949.subarray(0, 9), false)).toBe('cp949');
  });
});
