/**
 * 파일을 글로 보기: 글자마다 원래 바이트 위치를 함께 계산함 (글자를 골라 헥스의 같은 자리로)
 * 변환 규칙은 브라우저의 TextDecoder(WHATWG 표준)와 같고, 같은지는 시험으로 견줌
 */
export const TEXT_ENCODINGS = [
  'utf-8',
  'utf-16le',
  'utf-16be',
  'cp949',
  'windows-1252',
] as const;
export type TextEncoding = (typeof TEXT_ENCODINGS)[number];

/** 글인지 알아볼 때 읽는 앞부분 */
export const SAMPLE_BYTES = 64 * 1024;

const BAD = '\uFFFD';

export interface Decoded {
  text: string;
  /** text[i]가 시작하는 바이트, 마지막은 끝 (길이는 text.length + 1) */
  offsets: Uint32Array;
}

/** 바이트를 글자로: next는 i번째 바이트에서 읽은 글자와 쓴 바이트 수 */
function build(
  length: number,
  next: (i: number) => [char: string, used: number]
): Decoded {
  const chars: string[] = [];
  const offsets = new Uint32Array(length + 1);
  let units = 0;
  for (let i = 0; i < length; ) {
    const [char, used] = next(i);
    chars.push(char);
    for (let k = 0; k < char.length; k++) offsets[units++] = i;
    i += used;
  }
  offsets[units] = length;
  return { text: chars.join(''), offsets: offsets.slice(0, units + 1) };
}

function utf8(b: Uint8Array): Decoded {
  return build(b.length, (i) => {
    const c = b[i];
    if (c < 0x80) return [String.fromCharCode(c), 1];
    const more = c < 0xc2 || c > 0xf4 ? 0 : c < 0xe0 ? 1 : c < 0xf0 ? 2 : 3;
    if (!more) return [BAD, 1];
    let low = c === 0xe0 ? 0xa0 : c === 0xf0 ? 0x90 : 0x80;
    let high = c === 0xed ? 0x9f : c === 0xf4 ? 0x8f : 0xbf;
    let point = c & (0x3f >> more);
    for (let k = 1; k <= more; k++) {
      const d = b[i + k];
      // 이어지지 않으면 읽은 데까지가 깨진 글자 하나 (파일 끝도)
      if (d === undefined || d < low || d > high) return [BAD, k];
      point = (point << 6) | (d & 0x3f);
      low = 0x80;
      high = 0xbf;
    }
    return [String.fromCodePoint(point), more + 1];
  });
}

function utf16(b: Uint8Array, little: boolean): Decoded {
  const unit = (i: number) =>
    little ? b[i] | (b[i + 1] << 8) : (b[i] << 8) | b[i + 1];
  return build(b.length, (i) => {
    const left = b.length - i;
    if (left < 2) return [BAD, left];
    const u = unit(i);
    if (u < 0xd800 || u > 0xdfff) return [String.fromCharCode(u), 2];
    if (u > 0xdbff) return [BAD, 2];
    if (left < 4) return [BAD, left];
    const v = unit(i + 2);
    return v >= 0xdc00 && v <= 0xdfff
      ? [String.fromCharCode(u, v), 4]
      : [BAD, 2];
  });
}

let latin: string | undefined;
function windows1252(b: Uint8Array): Decoded {
  latin ??= new TextDecoder('windows-1252').decode(
    Uint8Array.from({ length: 256 }, (_, i) => i)
  );
  return build(b.length, (i) => [latin![b[i]], 1]);
}

// 두 바이트짜리는 표준 변환기에 물어보고 기억
const pairs = new Map<number, [string, number]>();
let korean: TextDecoder | undefined;
function cp949(b: Uint8Array): Decoded {
  const decoder = (korean ??= new TextDecoder('euc-kr'));
  return build(b.length, (i) => {
    const c = b[i];
    if (c < 0x80) return [String.fromCharCode(c), 1];
    if (c === 0x80 || c === 0xff || i + 1 >= b.length) return [BAD, 1];
    const key = (c << 8) | b[i + 1];
    let found = pairs.get(key);
    if (!found) {
      const char = decoder.decode(b.subarray(i, i + 2));
      // 짝이 맞지 않고 뒤가 영문이면 앞 바이트만 깨진 것
      found = char.length > 1 ? [BAD, 1] : [char, 2];
      pairs.set(key, found);
    }
    return found;
  });
}

export function decodeText(b: Uint8Array, encoding: TextEncoding): Decoded {
  switch (encoding) {
    case 'utf-8':
      return utf8(b);
    case 'utf-16le':
      return utf16(b, true);
    case 'utf-16be':
      return utf16(b, false);
    case 'cp949':
      return cp949(b);
    case 'windows-1252':
      return windows1252(b);
  }
}

/** 글에 나올 만한 글자의 비율 (표시 없는 UTF-16을 알아볼 때) */
function plausible(text: string) {
  if (!text) return 0;
  let good = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    if (
      (c >= 0x20 && c < 0x7f) ||
      c === 9 ||
      c === 10 ||
      c === 13 ||
      (c >= 0xa0 && c < 0x180) ||
      (c >= 0x2000 && c < 0x2070) ||
      (c >= 0x3000 && c < 0x3190) ||
      (c >= 0xac00 && c <= 0xd7a3)
    )
      good++;
  }
  return good / text.length;
}

/** 풀지 못한 글자가 처음 나오는 바이트 (원래 글에 적혀 있던 U+FFFD는 깨진 것이 아님), 없으면 -1 */
function brokenAt(b: Uint8Array, encoding: TextEncoding) {
  const { text, offsets } = decodeText(b, encoding);
  for (let i = text.indexOf(BAD); i >= 0; i = text.indexOf(BAD, i + 1)) {
    const at = offsets[i];
    const real =
      encoding === 'utf-8'
        ? b[at] === 0xef && b[at + 1] === 0xbf && b[at + 2] === 0xbd
        : encoding === 'utf-16le'
          ? b[at] === 0xfd && b[at + 1] === 0xff
          : encoding === 'utf-16be' && b[at] === 0xff && b[at + 1] === 0xfd;
    if (!real) return at;
  }
  return -1;
}

/** 탭, 줄 바꿈, 새 쪽, 색을 넣는 기호(ESC)가 아닌 제어 문자 */
const isControl = (v: number) =>
  v === 0x7f || (v < 0x20 && ![8, 9, 10, 12, 13, 0x1b].includes(v));

/** 표시(BOM)가 있는 UTF-16이 정말 글인지: 어느 나라 글자든, 짝이 맞고 제어 문자가 거의 없으면 */
function isMarkedText(even: Uint8Array, encoding: TextEncoding) {
  const at = brokenAt(even, encoding);
  // (앞부분만 읽어 마지막 글자가 잘린 것은 빼고)
  if (at >= 0 && at < even.length - 2) return false;
  const { text } = decodeText(even, encoding);
  let control = 0;
  for (let i = 1; i < text.length; i++)
    if (isControl(text.charCodeAt(i))) control++;
  return text.length > 1 && control <= text.length * 0.01;
}

/**
 * 글로 보이면 그 인코딩, 아니면 null (파일의 앞부분으로 판단)
 * 0으로 채워진 자리는 셈하지 않음: 일부가 지워진 글도 볼 수 있게
 */
export function detectText(
  sample: Uint8Array,
  whole = true
): TextEncoding | null {
  const [a, b, c] = sample;
  if (a === 0xef && b === 0xbb && c === 0xbf) return 'utf-8';
  const even = sample.subarray(0, sample.length & ~1);
  for (const encoding of ['utf-16le', 'utf-16be'] as const) {
    const marked =
      encoding === 'utf-16le'
        ? a === 0xff && b === 0xfe
        : a === 0xfe && b === 0xff;
    // FF FE는 다른 형식(MP3 등)에도 나오므로 글로 읽히는지도 봄
    if (marked && isMarkedText(even, encoding)) return encoding;
    // 표시가 없으면 영문·띄어쓰기·줄 바꿈에 붙는 0이 있어야 함 (CP949 한글도 UTF-16으로 읽으면 한글이 됨)
    const zeros = even.some(
      (v, i) => !v && i % 2 === (encoding === 'utf-16le' ? 1 : 0)
    );
    if (
      zeros &&
      even.length >= 4 &&
      plausible(decodeText(even, encoding).text) > 0.95
    )
      return encoding;
  }

  let filled = 0;
  let control = 0;
  let high = 0;
  for (const v of sample) {
    if (!v) continue;
    filled++;
    if (v >= 0x80) high++;
    else if (isControl(v)) control++;
  }
  if (!filled || control > filled * 0.01) return null;
  if (!high) return 'utf-8';
  // 앞부분만 읽었으면 끝의 글자가 잘렸을 수 있음
  const broken = (encoding: TextEncoding) => {
    const at = brokenAt(sample, encoding);
    return at >= 0 && (whole || at < sample.length - 4);
  };
  if (!broken('utf-8')) return 'utf-8';
  if (!broken('cp949')) return 'cp949';
  // 어떤 바이트든 글자가 되므로, 대부분이 영문일 때만
  return high < filled * 0.3 ? 'windows-1252' : null;
}
