import styled from 'styled-components';

export const Buttons = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  font-size: 0.75rem;

  button {
    min-height: calc(22px + var(--touch-row));
  }
`;

export const List = styled.ul`
  list-style: none;
  margin: 8px 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

export const Item = styled.li`
  text-align: left;
  border: 1px solid var(--main-line-color);
  border-radius: 4px;
  padding: 5px 6px;
  font-size: 0.75rem;
`;

export const ItemHead = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
`;

/** 누르면 그 파일·범위로 이동 */
export const ItemLink = styled.button.attrs({ type: 'button' })`
  flex: 1;
  min-width: 0;
  padding: 0;
  border: none;
  background: none;
  color: var(--ice-main-color);
  font: inherit;
  text-align: left;
  /* 이름의 공백을 합치지 않음 (적힌 그대로) */
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
`;

export const IconButton = styled.button.attrs({ type: 'button' })`
  display: flex;
  padding: calc(2px + var(--touch-row) / 2);
  border: none;
  background: none;
  color: var(--main-color);
  opacity: 0.6;
  cursor: pointer;

  &:hover,
  &:focus-visible {
    opacity: 1;
  }
`;

export const Detail = styled.div`
  color: var(--main-color);
  opacity: 0.7;
  font-size: 0.7rem;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
`;

export const Note = styled.textarea`
  width: 100%;
  min-height: 34px;
  margin-top: 4px;
  box-sizing: border-box;
  resize: vertical;
  color: var(--main-color);
  background-color: var(--main-bg-color);
  border: 1px solid var(--main-line-color);
  border-radius: 3px;
  font: inherit;
  font-size: 0.75rem;

  &:focus {
    outline: none;
    border-color: var(--ice-main-color);
  }
`;

/** 사건 메모의 첫 줄 */
export const PreviewButton = styled.button.attrs({ type: 'button' })`
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  margin: 8px 0;
  padding: 6px 8px;
  border: 1px solid var(--main-line-color);
  border-radius: 4px;
  background: none;
  color: var(--main-color);
  font: inherit;
  font-size: 0.75rem;
  text-align: left;
  cursor: pointer;

  svg {
    flex-shrink: 0;
  }
  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  &:hover,
  &[aria-expanded='true'] {
    color: var(--ice-main-color);
    border-color: var(--ice-main-color);
  }
`;
