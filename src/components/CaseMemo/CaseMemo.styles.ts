import styled, { css } from 'styled-components';
import { Btn } from '@/components/common/Btn/PrivacyBtn';
import type { Grip } from '@/hooks/useFloatingWindow';

/** 이보다 좁으면 창 대신 화면 위쪽에 붙임 (아래에서 올라오는 자판에 가리지 않게) */
export const SHEET = '(max-width: 640px)';

export const MemoButton = styled(Btn)<{ $open: boolean }>`
  gap: 4px;
  height: calc(23px + var(--touch-bar));
  font: inherit;
  color: ${({ $open }) =>
    $open ? 'var(--ice-main-color)' : 'var(--main-color)'};
  background-color: ${({ $open }) =>
    $open ? 'var(--main-hover-color)' : 'transparent'};
`;

/** 파일로 저장하지 않은 내용이 있다는 표시 */
export const Dot = styled.span`
  flex-shrink: 0;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: var(--ice-main-color-warning);
`;

export const Window = styled.section`
  position: fixed;
  z-index: 1050;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  color: var(--main-color);
  background-color: var(--main-bg-color);
  border: 1px solid var(--main-line-color);
  border-radius: 6px;
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.28);
  font-size: 0.75rem;

  &[hidden] {
    display: none;
  }
  &:focus-within {
    border-color: var(--ice-main-color);
  }

  @media ${SHEET} {
    /* 끌어 정한 자리(인라인 style)보다 우선 */
    top: 0 !important;
    left: 0 !important;
    width: 100% !important;
    height: 45dvh !important;
    border-width: 0 0 1px;
    border-radius: 0 0 8px 8px;
  }
`;

export const Header = styled.header`
  display: flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 4px 0 10px;
  border-bottom: 1px solid var(--main-line-color);
  cursor: move;
  touch-action: none;
  user-select: none;

  @media ${SHEET} {
    height: 40px;
    cursor: default;
  }
`;

export const Title = styled.h2`
  flex: 1;
  margin: 0;
  text-align: left;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--ice-main-color);
`;

/** 사건 이름과 작성자를 한 줄에 */
export const Fields = styled.div`
  display: flex;
  gap: 12px;
  padding: 3px 10px;
  border-bottom: 1px solid var(--main-line-color);

  > div {
    flex: 1;
    min-width: 0;
  }
  > div > :first-child {
    width: auto;
    flex-shrink: 0;
  }
  > div > :last-child {
    flex: 1;
    min-width: 0;
  }

  @media ${SHEET} {
    input {
      /* 16px보다 작으면 아이폰이 화면을 확대함 */
      font-size: 16px;
    }
  }
`;

export const CloseButton = styled.button.attrs({ type: 'button' })`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  padding: 0;
  border: none;
  border-radius: 3px;
  background: none;
  color: var(--main-color);
  cursor: pointer;

  &:hover,
  &:focus-visible {
    color: var(--ice-main-color);
    background-color: var(--main-hover-color);
  }

  @media ${SHEET} {
    width: 36px;
    height: 36px;
  }
`;

export const Text = styled.textarea`
  flex: 1;
  min-height: 0;
  box-sizing: border-box;
  padding: 10px 12px;
  border: none;
  outline: none;
  resize: none;
  color: var(--main-color);
  background: none;
  font: inherit;
  font-size: 0.85rem;
  line-height: 1.6;

  &::placeholder {
    color: var(--main-color);
    opacity: 0.5;
  }

  @media ${SHEET} {
    /* 16px보다 작으면 아이폰이 화면을 확대함 */
    font-size: 16px;
  }
`;

export const Tools = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-top: 1px solid var(--main-line-color);

  @media ${SHEET} {
    button {
      min-height: 32px;
    }
  }
`;

export const Status = styled.span`
  display: flex;
  align-items: center;
  gap: 5px;
  margin-left: auto;
  font-size: 0.7rem;
  white-space: nowrap;
`;

const EDGE = 6;
const line = {
  n: css`
    top: -3px;
    left: ${EDGE}px;
    right: ${EDGE}px;
    height: ${EDGE}px;
    cursor: ns-resize;
  `,
  s: css`
    bottom: -3px;
    left: ${EDGE}px;
    right: ${EDGE}px;
    height: ${EDGE}px;
    cursor: ns-resize;
  `,
  w: css`
    left: -3px;
    top: ${EDGE}px;
    bottom: ${EDGE}px;
    width: ${EDGE}px;
    cursor: ew-resize;
  `,
  e: css`
    right: -3px;
    top: ${EDGE}px;
    bottom: ${EDGE}px;
    width: ${EDGE}px;
    cursor: ew-resize;
  `,
  nw: css`
    top: -4px;
    left: -4px;
    cursor: nwse-resize;
  `,
  ne: css`
    top: -4px;
    right: -4px;
    cursor: nesw-resize;
  `,
  sw: css`
    bottom: -4px;
    left: -4px;
    cursor: nesw-resize;
  `,
  se: css`
    bottom: -4px;
    right: -4px;
    cursor: nwse-resize;
  `,
};

/** 변과 모서리를 끌어 크기를 바꿈 */
export const Edge = styled.div<{ $grip: Exclude<Grip, 'move'> }>`
  position: absolute;
  width: 12px;
  height: 12px;
  touch-action: none;
  ${({ $grip }) => line[$grip]}

  @media ${SHEET} {
    display: none;
  }
`;
