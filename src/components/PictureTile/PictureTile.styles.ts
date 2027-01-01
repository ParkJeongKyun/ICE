import styled from 'styled-components';
import { CHECKER } from '@/constants/checker';

/** 바둑판 한 칸의 가장 좁은 너비와 높이 */
export const TILE = { width: 124, height: 134 };

export const Tile = styled.div<{
  $cursor?: boolean;
  $chosen?: boolean;
  $active?: boolean;
}>`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  box-sizing: border-box;
  margin: 2px;
  padding: 4px;
  border-radius: 3px;
  cursor: pointer;
  color: ${({ $active }) =>
    $active ? 'var(--ice-main-color)' : 'var(--main-color)'};
  background: ${({ $cursor, $chosen }) =>
    $chosen
      ? 'color-mix(in srgb, var(--ice-main-color) 22%, transparent)'
      : $cursor
        ? 'var(--main-hover-color)'
        : 'transparent'};
  box-shadow: ${({ $cursor }) =>
    $cursor ? 'inset 0 0 0 1px var(--ice-main-color)' : 'none'};

  &:hover {
    background: var(--main-hover-color);
  }

  & > button {
    position: absolute;
    top: 4px;
    right: 4px;
    opacity: 0;
    background: var(--main-bg-color);
  }
  &:hover > button {
    opacity: 1;
  }
  @media (hover: none) {
    & > button {
      opacity: 1;
    }
  }
`;

export const Picture = styled.div`
  flex: 1 1 0;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.64rem;
  color: var(--main-color-reverse);

  img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
    background: ${CHECKER};
  }
`;

export const Caption = styled.div<{ $deleted?: boolean; $bad?: boolean }>`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: center;
  font-size: 0.66rem;
  line-height: 1.25;
  color: ${({ $bad }) => ($bad ? 'var(--ice-main-color-warning)' : 'inherit')};
  text-decoration: ${({ $deleted }) => ($deleted ? 'line-through' : 'none')};
`;
