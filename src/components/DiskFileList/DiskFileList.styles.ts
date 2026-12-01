import styled from 'styled-components';

export {
  IconBox,
  ResizeHandle,
  RowBtn,
} from '@/components/DiskIcons/DiskIcons.styles';

export const ROW_HEIGHT = 22;

/** 이름 · 크기 · 수정 · 만든 · 접근 · 번호 · (단추) */
const COLUMNS = 'minmax(160px, 3fr) 76px 132px 132px 132px 64px 24px';
const NARROW_COLUMNS = 'minmax(120px, 1fr) 70px 132px 24px';

export const ListContainer = styled.section`
  /* 열 수는 화면 폭이 아니라 이 창의 폭으로 정함 (옆 칸을 열면 좁아짐) */
  container-type: inline-size;
  display: flex;
  flex-direction: column;
  /* 좁은 화면에서도 탭과 헥스 뷰어 자리를 남김 (가운데 영역의 절반 이하) */
  flex-shrink: 1;
  min-height: 0;
  max-height: 45%;
  border-bottom: 1px solid var(--main-line-color);
  font-size: 0.74rem;
  color: var(--main-color);
`;

export const ListHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 2px 6px;
  min-height: 26px;
  border-bottom: 1px solid var(--main-line-color);
  white-space: nowrap;
`;

export const Crumbs = styled.nav`
  display: flex;
  align-items: center;
  gap: 2px;
  flex: 1;
  min-width: 0;
  overflow-x: auto;
  color: var(--main-color-reverse);

  & > button {
    border: none;
    background: none;
    padding: 0 2px;
    font: inherit;
    color: inherit;
    cursor: pointer;
  }
  & > button:hover {
    color: var(--ice-main-color);
  }
  & > button:last-of-type {
    color: var(--main-color);
  }
`;

export const Count = styled.span`
  flex-shrink: 0;
  font-size: 0.68rem;
  color: var(--main-color-reverse);
`;

export const HeaderBtn = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 3px;
  background: none;
  color: var(--main-color-reverse);
  cursor: pointer;

  &:hover:not(:disabled) {
    color: var(--main-color);
    background: var(--main-hover-color);
  }
  &:disabled {
    opacity: 0.35;
    cursor: default;
  }
`;

export const Grid = styled.div`
  overflow: auto;
  outline: none;
  /* 정해 둔 높이보다 자리가 모자라면 줄어듦 (가상 스크롤은 실제 높이를 다시 잼) */
  flex: 0 1 auto;
  min-height: ${ROW_HEIGHT * 2}px;

  &:focus-visible {
    box-shadow: inset 0 0 0 1px var(--ice-main-color);
  }
`;

const columns = `
  display: grid;
  grid-template-columns: ${COLUMNS};
  align-items: center;

  @container (max-width: 760px) {
    grid-template-columns: ${NARROW_COLUMNS};
    & > [data-wide] {
      display: none;
    }
  }
`;

export const HeadRow = styled.div`
  ${columns}
  position: sticky;
  top: 0;
  z-index: 1;
  height: ${ROW_HEIGHT}px;
  background: var(--main-bg-color);
  border-bottom: 1px solid var(--main-line-color);
`;

export const HeadCell = styled.button<{ $right?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: ${({ $right }) => ($right ? 'flex-end' : 'flex-start')};
  gap: 2px;
  height: 100%;
  padding: 0 6px;
  border: none;
  background: none;
  font: inherit;
  font-size: 0.7rem;
  color: var(--main-color-reverse);
  cursor: pointer;
  white-space: nowrap;

  &:hover {
    color: var(--main-color);
  }
`;

export const Row = styled.div<{
  $cursor?: boolean;
  $active?: boolean;
  $dim?: boolean;
  $deleted?: boolean;
}>`
  ${columns}
  height: ${ROW_HEIGHT}px;
  cursor: pointer;
  white-space: nowrap;
  color: ${({ $active }) =>
    $active ? 'var(--ice-main-color)' : 'var(--main-color)'};
  background: ${({ $cursor }) =>
    $cursor ? 'var(--main-hover-color)' : 'transparent'};
  box-shadow: ${({ $cursor }) =>
    $cursor ? 'inset 2px 0 0 var(--ice-main-color)' : 'none'};

  &:hover {
    background: var(--main-hover-color);
  }

  /* 지워진 항목은 취소선, NTFS 메타 파일($MFT 등)은 흐리게 */
  & > [data-name] {
    text-decoration: ${({ $deleted }) => ($deleted ? 'line-through' : 'none')};
    opacity: ${({ $deleted, $dim }) => ($deleted ? 0.55 : $dim ? 0.65 : 1)};
  }

  & > button {
    opacity: 0;
  }
  &:hover > button {
    opacity: 1;
  }
  /* 터치 화면은 마우스를 올릴 수 없으므로 늘 보임 */
  @media (hover: none) {
    & > button {
      opacity: 1;
    }
  }
`;

export const Cell = styled.span<{ $right?: boolean; $muted?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: ${({ $right }) => ($right ? 'flex-end' : 'flex-start')};
  gap: 4px;
  min-width: 0;
  padding: 0 6px;
  overflow: hidden;
  text-overflow: ellipsis;
  font-variant-numeric: tabular-nums;
  color: ${({ $muted }) => ($muted ? 'var(--main-color-reverse)' : 'inherit')};

  & > span {
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

export const Empty = styled.div`
  padding: 8px 10px;
  font-size: 0.7rem;
  font-style: italic;
  color: var(--main-color-reverse);
`;
