import styled from 'styled-components';
import { ICON_COLOR } from './DiskIcons';

/** 탐색기 트리와 파일 목록이 함께 쓰는 모양 */

/** 종류별 색을 입힌 아이콘 자리 */
export const IconBox = styled.span<{ $kind: keyof typeof ICON_COLOR }>`
  display: flex;
  flex-shrink: 0;
  color: ${({ $kind }) => ICON_COLOR[$kind]};
`;

/** 줄 끝의 작은 단추 (내려받기, 닫기) */
export const RowBtn = styled.button`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border: none;
  background: none;
  padding: 0 2px;
  color: var(--main-color-reverse);
  cursor: pointer;

  &:hover {
    color: var(--ice-main-color);
  }
`;

/** 아래 끝을 끌어 높이를 바꾸는 손잡이 */
export const ResizeHandle = styled.div`
  height: 5px;
  cursor: row-resize;
  border-top: 1px solid rgba(128, 128, 128, 0.15);
  touch-action: none;

  &:hover,
  &:active {
    background: var(--ice-main-color);
    opacity: 0.5;
  }
`;
