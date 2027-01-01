/** ZIP 안의 이름: 인코딩이 적혀 있지 않은 것은 바이트를 보고 짐작함 */

/** 짐작한 인코딩 (화면에 보일 이름) */
export type GuessedEncoding = 'CP949' | 'Shift_JIS' | 'CP437';

const decode = (bytes: Uint8Array, encoding: string) => {
  try {
    return new TextDecoder(encoding, { fatal: true }).decode(bytes);
  } catch {
    return undefined;
  }
};
const isAscii = (bytes: Uint8Array) => bytes.every((b) => b < 0x80);

/**
 * 한 ZIP의 이름들은 한 컴퓨터에서 만든 것이므로 함께 보고 정함
 * - CP949: 모두 풀리고, 두 바이트 글자의 절반 이상이 자주 쓰는 한글(KS X 1001) 자리
 * - Shift_JIS: 모두 풀리고 가나가 있음
 * - 나머지는 ZIP의 기본값인 CP437
 */
export function guessEncoding(names: Uint8Array[]): GuessedEncoding | null {
  const unknown = names.filter(
    (n) => !isAscii(n) && decode(n, 'utf-8') === undefined
  );
  if (!unknown.length) return null;
  let common = 0;
  let pairs = 0;
  for (const name of unknown)
    for (let i = 0; i < name.length; i++) {
      if (name[i] < 0x80) continue;
      pairs++;
      if (name[i] >= 0xb0 && name[i] <= 0xc8 && name[i + 1] >= 0xa1) common++;
      i++;
    }
  // 브라우저의 euc-kr은 CP949(확장 완성형)
  const korean = unknown.every((n) => decode(n, 'euc-kr') !== undefined);
  if (korean && common * 2 >= pairs) return 'CP949';
  const japanese = unknown.map((n) => decode(n, 'shift_jis'));
  if (
    japanese.every((n) => n !== undefined) &&
    japanese.some((n) => /[\u3041-\u30fa]/.test(n!))
  )
    return 'Shift_JIS';
  return korean && common > 0 ? 'CP949' : 'CP437';
}

/** CP437은 zip.js가 풂 (undefined) */
export function decodeName(bytes: Uint8Array, guessed: GuessedEncoding | null) {
  const utf8 = decode(bytes, 'utf-8');
  if (utf8 !== undefined) return utf8;
  if (guessed === 'CP949') return decode(bytes, 'euc-kr');
  if (guessed === 'Shift_JIS') return decode(bytes, 'shift_jis');
  return undefined;
}
