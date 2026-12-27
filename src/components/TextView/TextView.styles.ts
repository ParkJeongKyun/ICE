import styled from 'styled-components';

/** 한 줄의 높이 */
export const ROW = 18;
export const FONT = '12px monospace';

export const Frame = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 0;
`;

export const Bar = styled.div`
  display: flex;
  flex-shrink: 0;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 8px;
  padding: 3px 10px;
  border-bottom: 1px solid var(--main-line-color);
`;

/** 보이는 줄만 그림 (스크롤은 헥스 뷰어처럼 직접) */
export const Viewport = styled.div`
  position: relative;
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
  outline: none;
  font: ${FONT};
  /* 글자마다 잰 폭으로 줄을 나누므로 이웃 글자에 따라 폭이 달라지지 않게 */
  font-kerning: none;
  font-variant-ligatures: none;
  text-align: left;
  cursor: text;
  user-select: none;
  -webkit-user-select: none;
  touch-action: none;

  &:focus-visible {
    box-shadow: inset 0 0 0 1px var(--ice-main-color);
  }
`;

export const Line = styled.div`
  display: flex;
  height: ${ROW}px;
  line-height: ${ROW}px;
  white-space: pre;
`;

/** 줄이 시작하는 바이트 위치 */
export const Offset = styled.span<{ $width: number }>`
  flex-shrink: 0;
  box-sizing: border-box;
  width: ${({ $width }) => $width}px;
  padding-left: 10px;
  color: var(--main-color-reverse);
  cursor: default;
`;

export const LineText = styled.span`
  color: var(--main-color);
  tab-size: 4;

  /* 고른 글자는 헥스 뷰어와 같은 색 */
  mark {
    color: var(--ice-selected-color);
    background: var(--main-hover-color);
  }
`;
