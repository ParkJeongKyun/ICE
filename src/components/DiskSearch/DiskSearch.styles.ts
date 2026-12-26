import styled from 'styled-components';
import type { Columns } from '@/components/DiskFileList/DiskFileList.styles';

/** 이름 · 위치 · 크기 · 수정 · 만든 · (단추) */
export const SEARCH_COLUMNS: Columns = [
  'minmax(140px, 2fr) minmax(140px, 3fr) 76px 176px 176px calc(24px + var(--touch-row))',
  'minmax(120px, 2fr) minmax(120px, 3fr) 70px calc(24px + var(--touch-row))',
  'minmax(100px, 1fr) 64px calc(24px + var(--touch-row))',
];
/** 시각 · 기록 · 이름 · 위치 · 크기 · (단추) */
export const TIMELINE_COLUMNS: Columns = [
  '176px minmax(110px, 2fr) minmax(130px, 3fr) minmax(130px, 4fr) 76px calc(24px + var(--touch-row))',
  '176px minmax(90px, 1fr) minmax(110px, 2fr) calc(24px + var(--touch-row))',
  '176px minmax(90px, 1fr) calc(24px + var(--touch-row))',
];

export const Controls = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 6px;
  padding: 4px 6px;
  border-bottom: 1px solid var(--main-line-color);

  & > input[type='search'] {
    flex: 1 1 140px;
  }
  & label {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 0.7rem;
    color: var(--main-color-reverse);
  }
`;

export const Field = styled.input`
  min-width: 0;
  height: calc(22px + var(--touch-row));
  box-sizing: border-box;
  padding: 0 6px;
  border: 1px solid rgba(128, 128, 128, 0.35);
  border-radius: 3px;
  background: transparent;
  color: var(--main-color);
  color-scheme: light dark;
  font-size: 0.72rem;
  outline: none;

  &:focus {
    border-color: var(--ice-main-color);
  }
  &::placeholder {
    color: var(--main-color-reverse);
  }
`;

export const Select = styled(Field).attrs({ as: 'select' })`
  max-width: 160px;
  background: var(--main-bg-color);
`;

/** 창 종류 (좁으면 옆으로 밀어 봄) */
export const ViewTabs = styled.div`
  display: flex;
  align-self: stretch;
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;
`;

export const ViewBtn = styled.button`
  flex-shrink: 0;
  height: 100%;
  padding: 0 calc(8px - var(--touch-row) / 6);
  border: none;
  border-bottom: 2px solid transparent;
  background: none;
  font: inherit;
  color: var(--main-color-reverse);
  cursor: pointer;

  &[aria-pressed='true'] {
    color: var(--main-color);
    border-bottom-color: var(--ice-main-color);
  }
`;

export const Spacer = styled.span`
  flex: 1;
`;

/** 결과가 빠졌거나 순서에 주의할 점 */
export const Note = styled.div<{ $bad?: boolean }>`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px 8px;
  padding: 3px 8px;
  font-size: 0.68rem;
  border-bottom: 1px solid var(--main-line-color);
  color: ${({ $bad }) =>
    $bad ? 'var(--ice-main-color-warning)' : 'var(--main-color-reverse)'};
`;

/** 이름 뒤의 실제 형식 (확장자와 다를 때) */
export const Mismatch = styled.span`
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  gap: 2px;
  font-size: 0.66rem;
  color: var(--ice-main-color-warning);
`;

/** 디스크 위치 · 내용 · 어디 · 인코딩 · (단추) */
export const CONTENT_COLUMNS: Columns = [
  '110px minmax(160px, 3fr) minmax(160px, 3fr) 76px calc(24px + var(--touch-row))',
  '100px minmax(120px, 1fr) minmax(120px, 1fr) calc(24px + var(--touch-row))',
  '92px minmax(90px, 1fr) minmax(90px, 1fr) calc(24px + var(--touch-row))',
];

/** 찾은 곳과 앞뒤 (찾은 곳은 바탕색으로) */
export const ContentText = styled.span`
  white-space: pre;

  mark {
    color: inherit;
    background-color: var(--ice-border-primary);
    font-weight: 700;
  }
`;

/** 고른 자리 주변의 헥스 */
export const Peek = styled.pre`
  max-height: 120px;
  margin: 0;
  padding: 6px 8px;
  overflow: auto;
  border-top: 1px solid var(--main-line-color);
  color: var(--main-color);
  font-size: 0.68rem;
  line-height: 1.45;
  text-align: left;

  strong {
    display: block;
    color: var(--ice-main-color-warning);
  }
`;

/** 이름 · 규칙 · 위치 · (단추) */
export const YARA_COLUMNS: Columns = [
  'minmax(140px, 2fr) minmax(140px, 3fr) minmax(140px, 3fr) calc(24px + var(--touch-row))',
  'minmax(120px, 1fr) minmax(120px, 1fr) minmax(100px, 1fr) calc(24px + var(--touch-row))',
  'minmax(90px, 1fr) minmax(90px, 1fr) calc(24px + var(--touch-row))',
];

/** 규칙 파일 줄, 고른 파일의 일치 내용 */
export const YaraBox = styled.div`
  padding: 5px 8px;
  border-bottom: 1px solid var(--main-line-color);

  ul {
    max-height: 170px;
  }
`;
