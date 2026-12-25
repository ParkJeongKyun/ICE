/**
 * 16진수로 적은 글을 바이트로, 16진수가 아닌 글자가 있거나 자리가 안 맞으면 null
 * 0x1이나 \\x1처럼 앞머리가 있으면 한 바이트씩 나눠 한 자리도 받고, 없으면 두 자리씩 이어서 읽음
 */
export function parseHexInput(text: string): Uint8Array | null {
  const tokens = text.split(/[\s,;:|.%{}[\]()-]+/).filter(Boolean);
  let hex = '';
  for (const token of tokens) {
    const parts = token.split(/0x|\\x/i);
    // 앞머리가 없음
    if (parts.length === 1) {
      hex += token;
      continue;
    }
    if (parts[0]) return null;
    for (const part of parts.slice(1)) {
      if (!part) return null;
      hex += part.length === 1 ? `0${part}` : part;
    }
  }
  if (!/^([0-9a-f]{2})+$/i.test(hex)) return null;
  return Uint8Array.from(hex.match(/../g)!, (pair) => parseInt(pair, 16));
}
