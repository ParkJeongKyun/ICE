import { NumberBase } from '@/components/HexViewer/hexViewerConstants';
import { getRadix } from './formatters';

/**
 * 오프셋 관련 공통 유틸리티
 */

// 사용자 입력을 설정된 진법에 따라 10진수로 파싱
export const parseOffsetInput = (
  input: string,
  numberBase: NumberBase
): number => {
  const radix = getRadix(numberBase);
  // 지금 진법의 앞머리만 (16진수의 0B12는 2진수 표시가 아니라 숫자)
  const prefix = { 16: /^0x/i, 8: /^0o/i, 2: /^0b/i }[radix];
  const cleanInput = prefix ? input.replace(prefix, '') : input;
  return parseInt(cleanInput, radix);
};
