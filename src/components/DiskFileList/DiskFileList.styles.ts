import styled, { css } from 'styled-components';

export {
  IconBox,
  ResizeHandle,
  RowBtn,
} from '@/components/DiskIcons/DiskIcons.styles';

/** 줄 높이 (손가락으로 쓰는 기기에서는 --touch-row만큼 더) */
export const ROW_HEIGHT = 22;
/** 열 머리 줄 높이 (아래 선 포함), 왼쪽 탐색기의 찾기 칸 줄과 같게 해 선이 맞음 */
export const HEAD_HEIGHT = 27;

/** 열의 폭: 넓을 때, 좁을 때(data-wide 열을 숨김), 아주 좁을 때(data-mid 열도 숨김) */
export type Columns = readonly [wide: string, narrow: string, tiny: string];

/** 이름 · 크기 · 수정 · 만든 · 접근 · 번호 · (단추), 아주 좁으면 이름 · 크기만 */
const FILE_COLUMNS: Columns = [
  'minmax(160px, 3fr) 76px 176px 176px 176px 64px calc(24px + 2 * var(--touch-row))',
  'minmax(120px, 1fr) 70px 176px calc(24px + 2 * var(--touch-row))',
  'minmax(100px, 1fr) 64px calc(24px + 2 * var(--touch-row))',
];

export const ListContainer = styled.section`
  /* 열 수는 화면 폭이 아니라 이 창의 폭으로 정함 (옆 칸을 열면 좁아짐) */
  container-type: inline-size;
  display: flex;
  flex-direction: column;
  /* 좁은 화면에서도 탭과 헥스 뷰어 자리를 남김 (가운데 영역의 60% 이하) */
  flex-shrink: 1;
  min-height: 0;
  /* 휴대폰도 같음: 위쪽 칸 자체는 아래 패널 손잡이로 키움 */
  max-height: 60%;
  /* 붙어 있는 열 머리 줄이 옆 칸 크기 조절 막대를 덮지 않게 이 안에서만 쌓음 */
  isolation: isolate;
  /* 조건 칸이 길어도 아래의 탭 줄로 넘치지 않게 */
  overflow: hidden;
  border-bottom: 1px solid var(--main-line-color);
  font-size: 0.74rem;
  color: var(--main-color);
`;

export const ListHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  /* 왼쪽 탐색기의 제목 줄과 같은 높이 (아래 선이 맞음) */
  box-sizing: border-box;
  flex-shrink: 0;
  height: calc(26px + var(--touch-bar));
  padding: 0 6px;
  border-bottom: 1px solid var(--main-line-color);
  font-size: 0.74rem;
  white-space: nowrap;
`;

/** 지금 폴더의 경로 줄 (왼쪽 탐색기의 찾기 칸 줄과 같은 높이) */
export const PathRow = styled(ListHeader)`
  height: calc(27px + var(--touch-bar));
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
    /* 이름의 공백을 합치지 않음 (적힌 그대로) */
    white-space: pre;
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
  /* 좁으면 이것부터 줄임 (창 종류 단추가 밀려 가려지지 않게) */
  flex: 0 1000 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.68rem;
  color: var(--main-color-reverse);
`;

export const HeaderBtn = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  /* 좁은 화면에서 옆의 메뉴가 잘리지 않게 폭은 조금만 */
  width: calc(22px + var(--touch-row) / 2);
  height: calc(22px + var(--touch-row));
  border: none;
  border-radius: 3px;
  background: none;
  color: var(--main-color-reverse);
  cursor: pointer;

  &:hover:not(:disabled) {
    color: var(--main-color);
    background: var(--main-hover-color);
  }
  &[aria-pressed='true'] {
    color: var(--ice-main-color);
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
  /* 칸의 남는 자리를 채움 (가상 스크롤은 실제 높이를 다시 잼) */
  flex: 1 1 0;
  min-height: calc((${ROW_HEIGHT}px + var(--touch-row)) * 2);
  /* 아래에 고른 줄의 자세한 내용이 열려도 머리 줄 아래로 결과 세 줄은 온전히 보이게 */
  &[data-detail] {
    min-height: calc(
      ${HEAD_HEIGHT}px + var(--touch-bar) +
        (${ROW_HEIGHT}px + var(--touch-row)) * 3
    );
  }

  &:focus-visible {
    box-shadow: inset 0 0 0 1px var(--ice-main-color);
  }
`;

const columns = css<{ $columns?: Columns }>`
  display: grid;
  grid-template-columns: ${({ $columns = FILE_COLUMNS }) => $columns[0]};
  align-items: center;

  @container (max-width: 890px) {
    grid-template-columns: ${({ $columns = FILE_COLUMNS }) => $columns[1]};
    & > [data-wide] {
      display: none;
    }
  }

  @container (max-width: 440px) {
    grid-template-columns: ${({ $columns = FILE_COLUMNS }) => $columns[2]};
    & > [data-mid] {
      display: none;
    }
  }
`;

export const HeadRow = styled.div<{ $columns?: Columns }>`
  ${columns}
  position: sticky;
  top: 0;
  z-index: 1;
  box-sizing: border-box;
  height: calc(${HEAD_HEIGHT}px + var(--touch-bar));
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

/** 바둑판의 한 줄 */
export const TileRow = styled.div`
  display: grid;
`;

export const Row = styled.div<{
  $columns?: Columns;
  $cursor?: boolean;
  /** 여러 줄 고르기로 고름 */
  $chosen?: boolean;
  $active?: boolean;
  $dim?: boolean;
  $deleted?: boolean;
}>`
  ${columns}
  height: calc(${ROW_HEIGHT}px + var(--touch-row));
  cursor: pointer;
  white-space: nowrap;
  color: ${({ $active }) =>
    $active ? 'var(--ice-main-color)' : 'var(--main-color)'};
  background: ${({ $cursor, $chosen }) =>
    $chosen
      ? 'color-mix(in srgb, var(--ice-main-color) 22%, transparent)'
      : $cursor
        ? 'var(--main-hover-color)'
        : 'transparent'};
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
    /* 이름과 경로의 공백을 합치지 않음 (적힌 그대로) */
    white-space: pre;
  }
`;

export const Empty = styled.div`
  padding: 8px 10px;
  font-size: 0.7rem;
  font-style: italic;
  color: var(--main-color-reverse);
`;
