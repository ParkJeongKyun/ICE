import styled from 'styled-components';

/** 도구 탭 줄 (아래 내용을 내려 보아도 위에 붙어 있음, 높이는 가운데 탭 줄과 같음) */
export const ToolTabs = styled.div`
  position: sticky;
  top: 0;
  z-index: 2;
  display: flex;
  box-sizing: border-box;
  height: calc(26px + var(--touch-bar));
  border-bottom: 1px solid var(--main-line-color);
  background-color: var(--main-bg-color);
`;

export const ToolTab = styled.button.attrs({ type: 'button' })`
  flex: 1 1 auto;
  min-width: 0;
  padding: 0 4px;
  overflow: hidden;
  border: none;
  border-bottom: 2px solid transparent;
  background: none;
  color: var(--main-color-reverse);
  font: inherit;
  font-size: 0.72rem;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;

  &:hover,
  &:focus-visible {
    outline: none;
    color: var(--ice-main-color);
    background-color: var(--main-hover-color);
  }
  &[aria-selected='true'] {
    border-bottom-color: var(--ice-main-color);
    color: var(--ice-main-color);
  }
`;
