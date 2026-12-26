import type { NumberBase } from '@/components/HexViewer/hexViewerConstants';
import { getRadix } from './formatters';

const BASES = ['hexadecimal', 'decimal', 'octal', 'binary'] as const;
/** 진법 단추를 누르면 바뀌는 다음 진법 */
export const nextBase = (base: NumberBase): NumberBase =>
  BASES[(BASES.indexOf(base) + 1) % BASES.length];

const PREFIX = {
  hexadecimal: /^\s*0x/i,
  octal: /^\s*0o/i,
  binary: /^\s*0b/i,
  decimal: /^$/,
};
const OTHER = {
  hexadecimal: /[^0-9a-f]/gi,
  decimal: /[^0-9]/g,
  octal: /[^0-7]/g,
  binary: /[^01]/g,
};
/**
 * 입력 칸에 이 진법의 숫자만 남김 (앞머리 0x·0o·0b는 이 진법의 것이면 뗌)
 * 다른 진법으로 적은 것을 붙여 넣으면 틀린 자리가 되므로 비움 (10진수 칸의 0x1A2B)
 */
export const cleanDigits = (text: string, base: NumberBase) => {
  const digits = text.replace(PREFIX[base], '');
  const other = base === 'hexadecimal' ? /^\s*0o/i : /^\s*0[xob]/i;
  return other.test(digits) ? '' : digits.replace(OTHER[base], '');
};

/** 입력한 오프셋 (숫자가 없으면 NaN) */
export const parseOffsetInput = (input: string, base: NumberBase) =>
  parseInt(cleanDigits(input, base), getRadix(base));

const LITERAL = { hexadecimal: '0x', decimal: '', octal: '0o', binary: '0b' };
/** 칸에 적은 숫자와 그 진법 (진법을 바꾸면 글자가 아니라 값이 남아야 하므로 함께 둠) */
export interface OffsetText {
  text: string;
  base: NumberBase;
}
/** 적은 값을 이 진법으로 (같은 진법이면 적은 글자 그대로) */
export const inBase = ({ text, base }: OffsetText, to: NumberBase) =>
  !text || base === to
    ? text
    : BigInt(LITERAL[base] + text)
        .toString(getRadix(to))
        .toUpperCase();
