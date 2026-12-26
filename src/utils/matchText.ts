import type { SearchMatch } from './byteSearch';

const LABELS = {
  'UTF-8': 'utf-8',
  'UTF-16LE': 'utf-16le',
  CP949: 'euc-kr',
  CP1252: 'windows-1252',
} as const;

/** 줄을 바꾸거나 글자 방향을 바꾸는 문자는 점으로 (목록에서 다르게 보이지 않게) */
const HIDDEN =
  // eslint-disable-next-line no-control-regex
  /[\u0000-\u001f\u007f-\u009f\u200b\u200e\u200f\u2028-\u202e\u2066-\u2069\ufeff\ufffd]/g;

/** 찾은 곳과 앞뒤를 그 인코딩의 글자로 (hex로 찾은 것은 ASCII만, 나머지는 점) */
export function matchText({ bytes, at, length, encoding }: SearchMatch) {
  const decode = (part: Uint8Array) =>
    encoding === 'hex'
      ? Array.from(part, (b) =>
          b >= 0x20 && b < 0x7f ? String.fromCharCode(b) : '.'
        ).join('')
      : new TextDecoder(LABELS[encoding], { ignoreBOM: true })
          .decode(part)
          .replace(HIDDEN, '.');
  const end = Math.min(bytes.length, at + length);
  // UTF-16은 두 바이트가 한 글자라 찾은 곳과 짝을 맞춤
  const from = encoding === 'UTF-16LE' ? at % 2 : 0;
  return {
    before: decode(bytes.subarray(from, at)),
    match: decode(bytes.subarray(at, end)),
    after: decode(bytes.subarray(end)),
  };
}
