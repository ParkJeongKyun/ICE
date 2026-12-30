/** 찾은 곳의 앞뒤 글자 */
import { describe, expect, it } from 'vitest';
import { searchBytes, textPatterns } from '@/utils/byteSearch';
import { matchText } from '@/utils/matchText';

/** 가나다 = B0A1 B3AA B4D9, 한글 = C7D1 B1DB */
const KOREAN = [0xb0, 0xa1, 0xb3, 0xaa, 0xb4, 0xd9];
const WORD = [0xc7, 0xd1, 0xb1, 0xdb];
const before = (...parts: number[][]) => {
  const data = Uint8Array.from([...parts.flat(), ...WORD]);
  const { matches } = searchBytes(
    (offset, length) => data.subarray(offset, offset + length),
    data.length,
    textPatterns('한글', true)
  );
  return matchText(matches[0]);
};
const long = Array.from({ length: 200 }, () => KOREAN).flat();

describe('CP949로 찾은 곳의 앞부분', () => {
  it('글자 가운데에서 잘려도 다른 글자로 보이지 않음', () => {
    for (const shift of [0, 1]) {
      const { before: text, match } = before([0x20].slice(shift), long);
      expect(match).toBe('한글');
      expect(text).toMatch(/^\.?[가나다]+$/);
    }
  });

  it('띄어쓰기나 영문자가 섞여 있어도', () => {
    for (const mark of [[0x20], [0x41], [0x0d, 0x0a]])
      for (const shift of [0, 1]) {
        const cut = [...long.slice(shift), ...mark, ...KOREAN.slice(2)];
        const text = before(long, cut).before;
        expect(text).toMatch(/^\.?[가나다]*[ A.]{0,2}[가나다]+$/);
        expect(text.endsWith('나다')).toBe(true);
      }
  });

  it('파일의 처음이면 있는 그대로', () => {
    expect(before([0x41], KOREAN).before).toBe('A가나다');
  });
});
