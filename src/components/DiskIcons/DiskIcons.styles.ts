import styled from 'styled-components';
import { COARSE } from '@/constants/touch';
import { ICON_COLOR } from './DiskIcons';

/** 탐색기 트리와 파일 목록이 함께 쓰는 모양 */

/** 종류별 색을 입힌 아이콘 자리 */
export const IconBox = styled.span<{ $kind: keyof typeof ICON_COLOR }>`
  display: flex;
  flex-shrink: 0;
  color: ${({ $kind }) => ICON_COLOR[$kind]};
`;

/** 줄 끝의 작은 단추 (내려받기, 닫기) */
export const RowBtn = styled.button`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border: none;
  background: none;
  padding: 0 2px;
  color: var(--main-color-reverse);
  cursor: pointer;

  &:hover {
    color: var(--ice-main-color);
  }
  &:disabled {
    color: var(--main-color-reverse);
    cursor: not-allowed;
  }
  /* 손가락: 그림은 그대로, 누르는 자리만 줄 높이만큼 */
  @media ${COARSE} {
    align-self: stretch;
    min-width: 36px;
  }
`;

/**
 * 아래 끝을 끌어 높이를 바꾸는 손잡이 (좌우 패널 크기 조절 막대처럼)
 * 평소에는 1px 선, 잡을 수 있는 자리는 위아래로 조금 더 넓고, 올리거나 끄는 동안만 두껍게 보임
 */
export const ResizeHandle = styled.div`
  position: relative;
  z-index: 1;
  flex-shrink: 0;
  /* 선은 감싼 칸의 테두리 하나만 (여기서도 그으면 두 줄로 두꺼워 보임) */
  height: 1px;
  cursor: row-resize;
  touch-action: none;

  /* 잡는 자리는 선 위쪽으로만 넓힘 (아래로 넘치면 칸이 그만큼 스크롤되어 위 줄이 밀려 올라감) */
  &::before {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 5px;
  }

  &:hover::before,
  &:active::before {
    background: var(--ice-main-color);
  }

  /* 손가락: 5px는 잡기 어려워 손잡이 줄을 따로 두고 가운데에 잡는 막대를 보임
     (위 줄을 덮지 않게 겹치지 않고 자리를 차지함, 아래쪽 선은 감싼 칸의 테두리) */
  @media ${COARSE} {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 14px;
    background: none;
    border-top: 1px solid var(--main-line-color);

    &::before {
      position: static;
      width: 36px;
      height: 4px;
      border-radius: 2px;
      background: var(--main-line-color);
    }

    &:hover::before {
      background: var(--main-line-color);
    }
    &:active::before {
      background: var(--ice-main-color);
    }
  }
`;
