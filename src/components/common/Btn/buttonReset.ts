import { css } from 'styled-components';

/** 브라우저가 단추에 붙이는 모양을 지움 (div처럼 꾸미되 키보드로도 누를 수 있게) */
export const buttonReset = css`
  box-sizing: content-box;
  margin: 0;
  padding: 0;
  border: none;
  background: none;
  color: inherit;
  font: inherit;
  text-align: inherit;

  /* 키보드로 옮겨 온 자리 */
  &:focus-visible {
    outline: 1px solid var(--ice-main-color);
    outline-offset: -1px;
  }
`;
