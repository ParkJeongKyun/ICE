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
  const cleanInput = input.replace(/^(0x|0o|0b)/i, '');
  return parseInt(cleanInput, radix);
};
