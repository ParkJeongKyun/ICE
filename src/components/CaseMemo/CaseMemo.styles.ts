import styled, { css } from 'styled-components';
import { Btn } from '@/components/common/Btn/PrivacyBtn';
import { COARSE } from '@/constants/touch';
import type { Grip } from '@/hooks/useFloatingWindow';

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

  @media ${COARSE} {
    height: 40px;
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

  @media ${COARSE} {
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
`;

export const Tools = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-top: 1px solid var(--main-line-color);

  @media ${COARSE} {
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

/** 손가락으로 잡을 때 창 바깥쪽으로 더 넓히는 만큼 (안의 단추를 가리지 않게) */
const outward: Record<Exclude<Grip, 'move' | 's'>, string> = {
  n: '-10px 0 0',
  w: '0 0 0 -10px',
  e: '0 -10px 0 0',
  nw: '-10px 0 0 -10px',
  ne: '-10px -10px 0 0',
  sw: '0 0 -10px -10px',
  se: '0 -10px -10px 0',
};
const bar = css`
  position: relative;
  inset: auto;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: auto;
  height: 14px;
  border-top: 1px solid var(--main-line-color);

  &::before {
    content: '';
    width: 36px;
    height: 4px;
    border-radius: 2px;
    background: var(--main-line-color);
  }
  &:active::before {
    background: var(--ice-main-color);
  }
`;

/** 변과 모서리를 끌어 크기를 바꿈 */
export const Edge = styled.div<{ $grip: Exclude<Grip, 'move'> }>`
  position: absolute;
  width: 12px;
  height: 12px;
  touch-action: none;
  ${({ $grip }) => line[$grip]}

  /* 손가락: 아래쪽은 다른 칸처럼 잡는 막대가 있는 줄로, 나머지는 바깥으로 넓힘 */
  @media ${COARSE} {
    ${({ $grip }) =>
      $grip === 's'
        ? bar
        : `&::after { content: ''; position: absolute; inset: ${outward[$grip]}; }`}
  }
`;
