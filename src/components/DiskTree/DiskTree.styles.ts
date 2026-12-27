import styled from 'styled-components';

export {
  IconBox,
  ResizeHandle,
  RowBtn,
} from '@/components/DiskIcons/DiskIcons.styles';

/** 한 단계 들여쓰기 (안내선 간격) */
const INDENT = 12;

export const Toolbar = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  /* 파일 목록의 열 머리 줄과 같은 높이 (27px, 아래 선이 맞음) */
  box-sizing: border-box;
  height: calc(27px + var(--touch-bar));
  padding: 0 6px;
  border-bottom: 1px solid var(--main-line-color, rgba(128, 128, 128, 0.2));
`;

export const FilterInput = styled.input`
  flex: 1;
  min-width: 0;
  height: calc(22px + var(--touch-bar));
  padding: 0 6px;
  border: 1px solid rgba(128, 128, 128, 0.35);
  border-radius: 3px;
  background: transparent;
  color: var(--main-color);
  font-size: 0.72rem;
  outline: none;

  &:focus {
    border-color: var(--ice-main-color);
  }
  &::placeholder {
    color: var(--main-color-reverse);
  }
`;

export const ToolBtn = styled.button`
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: calc(22px + var(--touch-row));
  height: calc(22px + var(--touch-row));
  border: none;
  border-radius: 3px;
  background: none;
  color: var(--main-color-reverse);
  cursor: pointer;

  &:hover {
    color: var(--main-color);
    background: var(--main-hover-color);
  }
`;

export const TreeContainer = styled.div`
  padding: 2px 0 4px;
  font-size: 0.75rem;
  min-height: 60px;
  overflow: auto;
  outline: none;
`;

export const TreeRow = styled.div<{
  $active?: boolean;
  $muted?: boolean;
  $busy?: boolean;
  /** 파일 목록 창에 보이는 폴더 */
  $selected?: boolean;
}>`
  display: flex;
  align-items: center;
  gap: 4px;
  height: calc(22px + var(--touch-row));
  padding: 0 6px 0 4px;
  cursor: ${({ $busy }) => ($busy ? 'progress' : 'pointer')};
  white-space: nowrap;
  text-align: left;
  color: ${({ $active, $muted }) =>
    $active
      ? 'var(--ice-main-color)'
      : $muted
        ? 'var(--main-color-reverse)'
        : 'var(--main-color)'};
  background: ${({ $active, $selected }) =>
    $active || $selected ? 'var(--main-hover-color)' : 'transparent'};
  ${({ $selected }) =>
    $selected && 'box-shadow: inset 2px 0 0 var(--ice-main-color);'}
  outline: none;

  &:hover {
    background: var(--main-hover-color);
  }
  &:focus-visible {
    box-shadow: inset 0 0 0 1px var(--ice-main-color);
  }

  /* 마우스를 올린 줄(또는 키보드로 고른 줄)에만 내려받기·닫기 단추
     (visibility로 숨기면 키보드·화면 읽기 프로그램도 닿지 못하므로 투명도로) */
  & > button {
    opacity: 0;
  }
  &:hover > button,
  &:focus-visible > button,
  & > button:focus-visible {
    opacity: 1;
  }
  /* 터치 화면은 마우스를 올릴 수 없으므로 늘 보임 */
  @media (hover: none) {
    & > button {
      opacity: 1;
    }
  }
`;

/** 들여쓰기 한 칸 (가운데 세로 안내선) */
export const Guide = styled.span`
  align-self: stretch;
  flex-shrink: 0;
  width: ${INDENT}px;
  margin-right: -4px;
  background: linear-gradient(
      rgba(128, 128, 128, 0.25),
      rgba(128, 128, 128, 0.25)
    )
    no-repeat 6px 0 / 1px 100%;
`;

export const Chevron = styled.span<{ $open?: boolean; $hidden?: boolean }>`
  display: flex;
  flex-shrink: 0;
  width: 14px;
  justify-content: center;
  color: var(--main-color-reverse);
  visibility: ${({ $hidden }) => ($hidden ? 'hidden' : 'visible')};
  transform: rotate(${({ $open }) => ($open ? 90 : 0)}deg);
  transition: transform 0.12s ease;
`;

export const Name = styled.span<{
  $deleted?: boolean;
  $dim?: boolean;
  $fit?: boolean;
}>`
  /* $fit: 이름만큼만 차지하되 줄의 5분의 3까지 (나머지는 설명) */
  flex: ${({ $fit }) => ($fit ? '0 1 auto' : 1)};
  ${({ $fit }) => $fit && 'max-width: 60%;'}
  min-width: 0;
  /* 이름의 공백을 합치지 않음 (적힌 그대로) */
  white-space: pre;
  overflow: hidden;
  text-overflow: ellipsis;
  /* 지워진 항목 (복구해서 열 수는 있음) */
  text-decoration: ${({ $deleted }) => ($deleted ? 'line-through' : 'none')};
  /* 지워진 항목, NTFS 메타 파일($MFT 등)은 흐리게 */
  opacity: ${({ $deleted, $dim }) => ($deleted ? 0.55 : $dim ? 0.65 : 1)};
`;

export const Meta = styled.span<{ $rest?: boolean }>`
  flex-shrink: 0;
  font-size: 0.68rem;
  color: var(--main-color-reverse);
  font-variant-numeric: tabular-nums;
  /* 이미지 줄의 긴 설명: 이름 다음에 남는 자리만 (이름이 몇 글자로 줄지 않게) */
  ${({ $rest }) =>
    $rest &&
    `
    flex: 1 1 0;
    min-width: 0;
    overflow: hidden;
    text-align: right;
    text-overflow: ellipsis;
    white-space: nowrap;
  `}
`;

export const Hint = styled.div<{ $depth: number; $bad?: boolean }>`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px 6px;
  min-height: 22px;
  padding-left: ${({ $depth }) => 4 + $depth * INDENT + 22}px;
  font-size: 0.68rem;
  font-style: italic;
  color: ${({ $bad }) =>
    $bad ? 'var(--ice-main-color-warning)' : 'var(--main-color-reverse)'};
`;

export const HintBtn = styled.button`
  border: 1px solid var(--ice-main-color);
  border-radius: 3px;
  background: none;
  padding: calc(1px + var(--touch-row) / 3) 6px;
  font-size: 0.68rem;
  font-style: normal;
  color: var(--ice-main-color);
  cursor: pointer;

  &:hover {
    background: var(--main-hover-color);
  }
`;
