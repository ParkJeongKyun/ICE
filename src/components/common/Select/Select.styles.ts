import styled, { css } from 'styled-components';

/**
 * bar: 아래 상태 줄처럼 테두리 없이 줄 높이만큼
 * field: 다른 칸들 사이에 (테두리)
 * line: 이름 옆에 칸을 가득 (오른쪽 검색 칸)
 */
export type SelectVariant = 'bar' | 'field' | 'line';

const box = css`
  justify-content: space-between;
  box-sizing: border-box;
  min-height: calc(22px + var(--touch-row));
  padding: 0 6px;
  border-radius: 3px;
  background: var(--main-bg-color);
  color: var(--main-color);
`;

export const SelectButton = styled.button<{ $variant: SelectVariant }>`
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  height: 100%;
  padding: 0 6px;
  border: none;
  background: none;
  color: var(--ice-main-color);
  font: inherit;
  font-size: 0.7rem;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.2s;
  user-select: none;

  ${({ $variant }) => $variant !== 'bar' && box}
  ${({ $variant }) =>
    $variant === 'field' &&
    css`
      height: auto;
      max-width: 200px;
      border: 1px solid var(--main-line-color);
      font-size: 0.72rem;
    `}
  ${({ $variant }) =>
    $variant === 'line' &&
    css`
      width: 100%;
      font-size: 0.75rem;
    `}

  > span {
    overflow: hidden;
    text-overflow: ellipsis;
  }
  > svg {
    flex-shrink: 0;
    color: var(--main-color-reverse);
  }

  &:hover,
  &[aria-expanded='true'] {
    background-color: var(--main-hover-color);
  }
  &:focus-visible {
    outline: none;
    box-shadow: inset 0 0 0 1px var(--ice-main-color);
  }
`;

/** 맨 위 층(popover)에 띄워 어느 칸에도 잘리거나 가려지지 않음 */
export const SelectDropdown = styled.div`
  inset: auto;
  /* popover를 모르는 브라우저에서도 설정 창(1101)보다 위에 */
  z-index: 1200;
  box-sizing: border-box;
  margin: 0;
  padding: 5px;
  overflow-y: auto;
  border: 1px solid var(--main-line-color);
  border-radius: 3px;
  outline: none;
  background-color: var(--main-bg-color);
  box-shadow: 0 4px 12px var(--ice-shadow-heavy);
`;

export const SelectOption = styled.div`
  padding: calc(3px + var(--touch-row) / 2) 6px;
  border-radius: 3px;
  outline: none;
  font-size: 0.7rem;
  text-align: left;
  white-space: nowrap;
  color: var(--main-color);
  cursor: pointer;
  user-select: none;

  &[aria-selected='true'] {
    background-color: var(--main-hover-color);
  }
  &:hover,
  &:focus {
    background-color: var(--main-hover-color);
    color: var(--ice-main-color);
  }
`;
