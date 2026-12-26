import { describe, expect, it } from 'vitest';
import { cleanDigits, inBase, parseOffsetInput } from '@/utils/offsetUtils';

const BASES = [
  ['hexadecimal', 16],
  ['decimal', 10],
  ['octal', 8],
  ['binary', 2],
] as const;

describe('오프셋 입력', () => {
  it('진법을 바꿔도 값이 그대로 (4GB와 2TB를 넘는 자리도)', () => {
    for (const n of [0, 18, 255, 2 ** 31, 2 ** 32 + 1, 2 ** 41 + 12345])
      for (const [from, a] of BASES)
        for (const [to, b] of BASES) {
          const text = n.toString(a).toUpperCase();
          const shown = inBase({ text, base: from }, to);
          expect(shown).toBe(n.toString(b).toUpperCase());
          expect(parseOffsetInput(shown, to)).toBe(n);
        }
    expect(inBase({ text: '', base: 'hexadecimal' }, 'binary')).toBe('');
  });

  it('다른 진법으로 적은 것은 받지 않음', () => {
    expect(cleanDigits('0x1A', 'hexadecimal')).toBe('1A');
    expect(cleanDigits('0x1A', 'decimal')).toBe('');
    expect(cleanDigits('0b11', 'octal')).toBe('');
  });
});
