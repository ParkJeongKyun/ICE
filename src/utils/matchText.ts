import type { SearchMatch } from './byteSearch';
import { HIDDEN_CHARS } from './shownName';

const LABELS = {
  'UTF-8': 'utf-8',
  'UTF-16LE': 'utf-16le',
  CP949: 'euc-kr',
  CP1252: 'windows-1252',
} as const;

/** 줄을 바꾸거나 글자 방향을 바꾸는 문자는 점으로 (목록에서 다르게 보이지 않게) */
const HIDDEN = new RegExp(`[${HIDDEN_CHARS}\\t\\n\\u2028\\u2029\\ufffd]`, 'g');

/** 앞부분에서 글자가 온전히 시작하는 자리 (파일의 처음이 아니면 글자 가운데에서 잘렸을 수 있음) */
function firstWhole({ bytes, at, index, encoding }: SearchMatch) {
  // UTF-16은 두 바이트가 한 글자라 찾은 곳과 짝을 맞춤
  if (encoding === 'UTF-16LE') return at % 2;
  if (encoding !== 'CP949' || index === at) return 0;
  // CP949 한글은 0x80 이상인 바이트로 시작해 두 바이트씩이므로, 그다음 글자에서부터 거꾸로 짝을 맞춤
  const next = bytes.subarray(0, at).findIndex((b) => b < 0x80);
  if (next < 0) return at % 2;
  // 영문자는 한글의 뒤 바이트일 수도 있어, 그 뒤부터만 확실함
  return bytes[next] < 0x41 ? next % 2 : next + 1;
}

/** 찾은 곳과 앞뒤를 그 인코딩의 글자로 (hex로 찾은 것은 ASCII만, 나머지는 점) */
export function matchText(found: SearchMatch) {
  const { bytes, at, length, encoding } = found;
  const decode = (part: Uint8Array) =>
    encoding === 'hex'
      ? Array.from(part, (b) =>
          b >= 0x20 && b < 0x7f ? String.fromCharCode(b) : '.'
        ).join('')
      : new TextDecoder(LABELS[encoding], { ignoreBOM: true })
          .decode(part)
          .replace(HIDDEN, '.');
  const end = Math.min(bytes.length, at + length);
  const from = firstWhole(found);
  return {
    before: (from ? '.' : '') + decode(bytes.subarray(from, at)),
    match: decode(bytes.subarray(at, end)),
    after: decode(bytes.subarray(end)),
  };
}
