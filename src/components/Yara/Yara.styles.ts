import styled from 'styled-components';

export const RuleChips = styled.ul`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 0.7rem;

  li {
    display: flex;
    align-items: center;
    gap: 2px;
    max-width: 100%;
    padding: 1px 2px 1px 6px;
    border: 1px solid var(--main-line-color);
    border-radius: 3px;
  }
  li[data-bad] {
    border-color: var(--ice-main-color-warning);
    color: var(--ice-main-color-warning);
  }
  span {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

/** 규칙을 직접 쓰는 칸 */
export const Editor = styled.textarea`
  display: block;
  box-sizing: border-box;
  width: 100%;
  min-height: 90px;
  margin-top: 6px;
  padding: 6px 8px;
  resize: vertical;
  border: 1px solid var(--main-line-color);
  border-radius: 3px;
  background: none;
  color: var(--main-color);
  font-family: monospace;
  font-size: 0.72rem;
  line-height: 1.45;

  &:focus {
    outline: none;
    border-color: var(--ice-main-color);
  }
`;

export const EditorButtons = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 4px;
`;

/** 규칙 파일을 쓸 수 없는 이유 (엔진이 알려 준 줄 번호와 함께) */
export const RuleError = styled.pre`
  max-height: 140px;
  margin: 4px 0 0;
  padding: 6px 8px;
  overflow: auto;
  border: 1px solid var(--ice-main-color-warning);
  border-radius: 3px;
  font-size: 0.65rem;
  line-height: 1.4;
  text-align: left;
`;

export const Message = styled.p<{ $bad?: boolean }>`
  margin: 6px 0 0;
  font-size: 0.7rem;
  text-align: left;
  color: ${({ $bad }) =>
    $bad ? 'var(--ice-main-color-warning)' : 'var(--main-color)'};
`;

export const Matches = styled.ul`
  max-height: 320px;
  margin: 6px 0 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
  font-size: 0.72rem;
  text-align: left;

  > li {
    padding: 5px 6px;
    border: 1px solid var(--main-line-color);
    border-radius: 3px;
  }
  > li + li {
    margin-top: 4px;
  }
`;

export const RuleName = styled.div`
  font-weight: 600;
  overflow-wrap: anywhere;

  small {
    margin-left: 6px;
    font-weight: 400;
    opacity: 0.6;
  }
`;

export const RuleMeta = styled.div`
  font-size: 0.68rem;
  opacity: 0.75;
  overflow-wrap: anywhere;
`;

/** 문자열마다 찾은 위치 (누르면 그 자리로) */
export const Places = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 1px 7px;
  margin-top: 2px;
  font-family: monospace;
  font-size: 0.68rem;

  button {
    padding: 0;
    border: none;
    background: none;
    color: var(--ice-main-color);
    font: inherit;
    cursor: pointer;
  }
  button:hover,
  button:focus-visible {
    text-decoration: underline;
  }
`;
