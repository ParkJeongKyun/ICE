import styled from 'styled-components';
import { PlainIconButton } from '@/components/common/Btn/IconButton';

export const SearchDiv = styled.div`
  display: flex;
  text-align: center;
  align-items: center;
  gap: 5px;
  justify-content: space-between;
  padding: 2px 0px;
  user-select: none;
`;

export const SearchLabel = styled.div`
  width: 20%;
  font-size: 0.75rem;
  text-align: start;
`;

export const SearchData = styled.div`
  width: 80%;
`;

// 인풋
export const SearchInput = styled.input`
  width: 100%;
  color: var(--main-color);
  background-color: var(--main-bg-color);
  border: none;
  border-bottom: 1px solid var(--main-line-color);
  box-sizing: border-box;
  font-size: 0.75rem;
  min-height: 25px;
  &:focus,
  &:hover {
    outline: none;
    background-color: var(--main-hover-color-primary);
  }
`;

export const CaseButton = styled(PlainIconButton)`
  padding: calc(2px + var(--touch-row) / 2) 5px;

  &[aria-pressed='true'] {
    opacity: 1;
    color: var(--ice-main-color);
    background-color: var(--main-hover-color);
    font-weight: 700;
  }
`;

/** 검색어 칸 아래의 안내나 잘못 쓴 이유 */
export const Hint = styled.div<{ $bad: boolean }>`
  padding: 2px 0 2px calc(20% + 5px);
  font-size: 0.65rem;
  text-align: left;
  color: ${({ $bad }) =>
    $bad ? 'var(--ice-main-color-warning)' : 'var(--main-color)'};
  opacity: ${({ $bad }) => ($bad ? 1 : 0.6)};

  &:empty {
    display: none;
  }
`;

export const SearchResultBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 4px 0 2px;
  font-size: 0.7rem;
  text-align: left;

  > span {
    min-width: 0;
    overflow-wrap: anywhere;
  }
  > div {
    display: flex;
    flex-shrink: 0;
  }
`;

/** 찾은 곳의 목록 */
export const Rows = styled.ul`
  max-height: 220px;
  margin: 2px 0 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
  border: 1px solid var(--main-line-color);
  border-radius: 3px;

  li {
    /* 결과가 수천 개여도 보이는 줄만 그림 */
    content-visibility: auto;
    contain-intrinsic-size: auto calc(22px + var(--touch-row));
  }
`;

export const Row = styled.button.attrs({ type: 'button' })`
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: calc(22px + var(--touch-row));
  padding: 0 6px;
  border: none;
  background: none;
  color: var(--main-color);
  font-family: monospace;
  font-size: 0.7rem;
  text-align: left;
  cursor: pointer;

  > :first-child {
    flex-shrink: 0;
    color: var(--ice-main-color);
  }
  /* 찾은 글자는 늘 보이게: 좁으면 뒤의 글부터 줄이고, 그다음 앞의 글을 왼쪽부터 가림 */
  > :nth-child(2) {
    display: flex;
    flex: 1;
    min-width: 0;
    overflow: hidden;
    white-space: pre;

    > :first-child {
      display: flex;
      flex: 0 1 auto;
      justify-content: flex-end;
      min-width: 0;
      overflow: hidden;
    }
    > mark {
      flex: 0 0 auto;
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    > :last-child {
      flex: 0 1000 auto;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }
  small {
    flex-shrink: 0;
    opacity: 0.6;
  }
  mark {
    color: inherit;
    background-color: var(--ice-border-primary);
    font-weight: 700;
  }
  &:hover,
  &:focus-visible {
    outline: none;
    background-color: var(--main-hover-color);
  }
  &[aria-current='true'] {
    background-color: var(--main-hover-color);
    box-shadow: inset 2px 0 0 var(--ice-main-color);
  }
`;
