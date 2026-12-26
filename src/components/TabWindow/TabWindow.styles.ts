import styled from 'styled-components';
import { buttonReset } from '@/components/common/Btn/buttonReset';

// 스타일드 컴포넌트
export const TabWindowContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  overflow: hidden;

  /* 목록만 볼 때는 디스크 창이 남은 자리를 모두 씀 (끌어 정한 높이보다 우선) */
  &[data-view='list'] > section,
  &[data-view='list'] > [data-panel] > section {
    flex: 1 1 0;
    max-height: none;
  }
  &[data-view='list'] section > [role='grid'],
  &[data-view='list'] section > [data-fill] {
    flex: 1 1 0;
    height: auto !important;
  }
  &[data-view='list'] section > [role='separator'] {
    display: none;
  }
`;

export const TabRow = styled.div<{ $empty: boolean }>`
  display: flex;
  align-items: center;
  flex-shrink: 0;
  border-bottom: ${(props) =>
    props.$empty ? 'none' : '1px solid var(--main-line-color)'};
`;

/** 목록 · 나란히 · 헥스 (좁으면 그림만) */
export const Switch = styled.div`
  display: flex;
  flex-shrink: 0;
  align-self: stretch;
  border-left: 1px solid var(--main-line-color);

  button {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 0 7px;
    border: none;
    background: none;
    color: var(--main-color-reverse);
    font: inherit;
    font-size: 0.68rem;
    cursor: pointer;
  }
  button:disabled {
    opacity: 0.4;
    cursor: default;
  }
  button:hover:enabled,
  button:focus-visible {
    outline: none;
    color: var(--ice-main-color);
    background-color: var(--main-hover-color);
  }
  button[aria-pressed='true'] {
    color: var(--ice-main-color);
    background-color: var(--main-hover-color);
  }
  @media (max-width: 640px) {
    span {
      display: none;
    }
  }
`;

/** 탭 메뉴를 여는 단추 (탭이 둘 이상일 때) */
export const MoreBtn = styled.button.attrs({ type: 'button' })`
  ${buttonReset}
  display: flex;
  align-items: center;
  align-self: stretch;
  flex-shrink: 0;
  padding: 0 7px;
  color: var(--main-color-reverse);
  cursor: pointer;

  &:hover,
  &[aria-expanded='true'] {
    color: var(--ice-main-color);
    background-color: var(--main-hover-color);
  }
`;

export const Menu = styled.div`
  position: fixed;
  /* 떠 있는 메모창(1050)보다 위에 */
  z-index: 1060;
  min-width: 140px;
  padding: 5px;
  border: 1px solid var(--main-line-color);
  border-radius: 4px;
  outline: none;
  background-color: var(--main-bg-color);
  box-shadow: 0 2px 8px var(--ice-shadow-heavy);
  user-select: none;

  button {
    ${buttonReset}
    display: block;
    box-sizing: border-box;
    width: 100%;
    padding: 4px 10px;
    border-radius: 3px;
    color: var(--main-color);
    font-size: 0.75rem;
    text-align: left;
    white-space: nowrap;
    cursor: pointer;
  }
  button:hover:enabled,
  button:focus {
    outline: none;
    color: var(--ice-main-color);
    background: var(--main-hover-color);
  }
  button:disabled {
    color: var(--main-disabled-color);
    cursor: default;
  }
  @media (pointer: coarse) {
    button {
      padding: 9px 12px;
    }
  }
`;

export const TabsContainer = styled.div`
  display: flex;
  align-items: center;
  overflow-x: auto;
  flex: 1;
  min-width: 0;

  /* 스크롤 디자인 */
  &::-webkit-scrollbar {
    display: block !important;
    width: 5px;
    height: 5px;
  }
  &::-webkit-scrollbar-thumb {
    cursor: pointer;
    background-color: var(--scrollbar-color);
    transition: background-color 0.2s;

    &:hover {
      background-color: var(--scrollbar-color-hover);
    }
  }
  /* 스크롤 디자인 */
`;

export const Tab = styled.div<{ $active: boolean }>`
  display: flex;
  align-items: center;
  font-size: 0.7rem;
  font-weight: 700;
  height: 25px;
  padding: 0px 5px 0px 15px;
  border-right: 1px solid var(--main-line-color);
  cursor: pointer;
  position: relative;
  color: ${(props) =>
    props.$active ? 'var(--ice-main-color)' : 'var(--main-color)'};
  &:hover {
    color: var(--ice-main-color);
    background-color: var(--main-hover-color);
    ${(props) =>
      props.$active
        ? ''
        : `
          &::after {
            content: '';
            position: absolute;
            left: 0;
            right: 0;
            bottom: 0;
            height: 2px;
            background: var(--main-hover-line-color);
            pointer-events: none;
          }
        `};
    svg {
      stroke: var(--main-hover-line-color);
    }
  }
  /* 내부선 효과: 활성화 시 ::after로 표시 */
  &::after {
    content: '';
    display: ${(props) => (props.$active ? 'block' : 'none')};
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 2px;
    background: var(--ice-main-color);
    pointer-events: none;
  }
  white-space: nowrap; /* 줄 바꿈 방지 */
`;

export const CloseBtn = styled.button.attrs({ type: 'button' })<{
  $active: boolean;
  $disabled?: boolean;
}>`
  ${buttonReset}
  margin-left: 5px;
  display: flex;
  align-items: center;
  cursor: ${(props) => (props.$disabled ? 'not-allowed' : 'pointer')};
  opacity: ${(props) => (props.$disabled ? 0.5 : 1)};
  svg {
    stroke: ${(props) => (props.$active ? 'var(--main-line-color)' : 'none')};
  }
  &:hover {
    ${(props) =>
      props.$disabled
        ? ''
        : `
          svg {
            stroke: var(--ice-main-color);
          }
        `}
  }
`;

/** 연 탭도 고른 폴더도 없을 때 */
export const EmptyNote = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  height: 100%;
  padding: 16px;
  box-sizing: border-box;
  font-size: 0.8rem;
  text-align: center;
  color: var(--main-color-reverse);
`;

export const TabContentContainer = styled.div`
  flex-grow: 1; // 남는 부분을 전부 차지
  padding: 0px;
  overflow: hidden; // 콘텐츠가 많을 경우 스크롤

  @media (max-width: 900px) {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
`;

export const TabLabel = styled.div`
  max-width: 250px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;
