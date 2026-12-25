import { describe, expect, it } from 'vitest';
import { getLayoutConfig } from '@/components/HexViewer/hexViewerConstants';
import { calculateScrollbarTop, hexToBytes } from '@/utils/hexViewer';
import { parseHexInput } from '@/utils/hexInput';
import { cleanDigits, parseOffsetInput } from '@/utils/offsetUtils';

describe('getLayoutConfig', () => {
  it('파일 크기로 전체 행 수를 계산 (마지막 행은 일부만 차도 1행)', () => {
    expect(getLayoutConfig(1440, 16, 'hexadecimal', 64).rowCount).toBe(4);
    expect(getLayoutConfig(1440, 16, 'hexadecimal', 65).rowCount).toBe(5);
    expect(getLayoutConfig(1440, 16, 'hexadecimal', 0).rowCount).toBe(0);
  });

  it('bytesPerRow는 8~64로 제한', () => {
    expect(getLayoutConfig(1440, 4).bytesPerRow).toBe(8);
    expect(getLayoutConfig(1440, 128).bytesPerRow).toBe(64);
  });

  it('오프셋 칸은 최소 8자리, 큰 파일은 자릿수만큼 넓어짐', () => {
    const small = getLayoutConfig(1440, 16, 'hexadecimal', 1024);
    const large = getLayoutConfig(1440, 16, 'hexadecimal', 2 ** 40); // 1TB
    expect(small.offsetWidth).toBe(8 * small.offsetCharWidth);
    expect(large.offsetWidth).toBe(10 * large.offsetCharWidth);
    expect(large.HEX_START_X).toBeGreaterThan(small.HEX_START_X);
  });

  it('768px 미만은 모바일 레이아웃', () => {
    expect(getLayoutConfig(767).rowHeight).toBeLessThan(
      getLayoutConfig(768).rowHeight
    );
  });
});

describe('calculateScrollbarTop', () => {
  it('현재 행 비율만큼 스크롤바를 이동하고 범위를 벗어나지 않음', () => {
    expect(calculateScrollbarTop(0, 1000, 500, 50)).toBe(0);
    expect(calculateScrollbarTop(500, 1000, 500, 50)).toBe(225);
    expect(calculateScrollbarTop(1000, 1000, 500, 50)).toBe(450);
    expect(calculateScrollbarTop(2000, 1000, 500, 50)).toBe(450);
  });

  it('스크롤할 행이 없으면 0', () => {
    expect(calculateScrollbarTop(10, 0, 500, 50)).toBe(0);
  });
});

describe('parseOffsetInput', () => {
  it.each([
    ['3FFFFF0', 'hexadecimal', 0x3fffff0],
    ['0x10', 'hexadecimal', 16],
    ['777', 'octal', 511],
    ['0b101', 'binary', 5],
    ['100', 'decimal', 100],
    // 16진수의 0B는 2진수 표시가 아니라 숫자
    ['0B12', 'hexadecimal', 0x0b12],
  ] as const)('%s (%s)', (input, base, expected) => {
    expect(parseOffsetInput(input, base)).toBe(expected);
  });
});

describe('hexToBytes', () => {
  it('두 자리씩 바이트로 (대소문자 무관)', () => {
    expect([...hexToBytes('4d5A90')]).toEqual([0x4d, 0x5a, 0x90]);
  });

  it('자리 수가 홀수면 앞에 0을 붙임', () => {
    expect([...hexToBytes('ABC')]).toEqual([0x0a, 0xbc]);
  });

  it('빈 문자열은 빈 배열', () => {
    expect(hexToBytes('')).toHaveLength(0);
  });
});

it('오프셋 칸: 이 진법의 숫자만, 다른 진법으로 적은 것은 틀린 자리로 읽지 않음', () => {
  expect(cleanDigits(' 0x1A2b g', 'hexadecimal')).toBe('1A2b');
  expect(cleanDigits('0b12', 'hexadecimal')).toBe('0b12');
  expect(cleanDigits('1,234', 'decimal')).toBe('1234');
  for (const base of ['decimal', 'octal', 'binary'] as const)
    expect(cleanDigits('0x1A2B', base)).toBe('');
});

it.each([
  ['48 65', [0x48, 0x65]],
  ['4865', [0x48, 0x65]],
  ['0x48 0x65', [0x48, 0x65]],
  ['{0x1, 0x2}', [1, 2]],
  ['\\x48\\x65', [0x48, 0x65]],
  ['%48%65', [0x48, 0x65]],
  ['hello', null],
  ['486', null],
  ['0x48656', null],
  ['', null],
])('Hex 변환 입력 %s', (text, expected) => {
  const got = parseHexInput(text);
  expect(got && [...got]).toEqual(expected);
});
