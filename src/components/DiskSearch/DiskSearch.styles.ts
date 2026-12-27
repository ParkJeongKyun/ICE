import styled from 'styled-components';
import type { Columns } from '@/components/DiskFileList/DiskFileList.styles';

/** 이름 · 위치 · 크기 · 수정 · 만든 · (단추), 좁으면 이름과 위치만 (같은 이름의 파일을 가릴 수 있게) */
export const SEARCH_COLUMNS: Columns = [
  'minmax(140px, 2fr) minmax(140px, 3fr) 76px 176px 176px calc(24px + 2 * var(--touch-row))',
  'minmax(120px, 2fr) minmax(120px, 3fr) 70px calc(24px + 2 * var(--touch-row))',
  'minmax(90px, 1fr) minmax(90px, 1fr) calc(24px + 2 * var(--touch-row))',
];
/** 시각 · 기록 · 이름 · 위치 · 크기 · (단추), 좁아도 기록(어느 시각인지)은 남김 */
export const TIMELINE_COLUMNS: Columns = [
  '176px minmax(110px, 3fr) minmax(130px, 3fr) minmax(130px, 4fr) 76px calc(24px + 2 * var(--touch-row))',
  '176px minmax(90px, 1fr) minmax(110px, 2fr) calc(24px + 2 * var(--touch-row))',
  // 가운데가 가장 좁을 때(240px)와 작은 휴대폰(320px)에서도 옆으로 넘치지 않게 시각 칸도 줄어듦
  'minmax(110px, 176px) minmax(40px, 1fr) minmax(50px, 1fr) calc(24px + 2 * var(--touch-row))',
];

export const Controls = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 6px;
  padding: 4px 6px;
  border-bottom: 1px solid var(--main-line-color);
  /* 줄지 않음 (좁아서 여러 줄이 되어도 눌려 가려지지 않게, 모자라면 칸 전체가 스크롤) */
  flex-shrink: 0;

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

/** 창 종류 (좁으면 옆으로 밀어 봄) */
export const ViewTabs = styled.div`
  display: flex;
  align-self: stretch;
  flex: 0 1 auto;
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
  text-align: left;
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
  '110px minmax(160px, 3fr) minmax(160px, 3fr) 76px calc(24px + 2 * var(--touch-row))',
  '100px minmax(120px, 1fr) minmax(120px, 1fr) calc(24px + 2 * var(--touch-row))',
  // 가운데가 가장 좁을 때(240px)에도 옆으로 넘치지 않게
  'minmax(84px, 92px) minmax(56px, 1fr) minmax(56px, 1fr) calc(24px + 2 * var(--touch-row))',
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
  /* 칸의 3분의 1까지만 (결과 줄이 여러 개 보이게), 줄어도 세 줄은 온전히 (찾은 줄이 둘째 줄) */
  flex: 0 1 auto;
  min-height: 60px;
  max-height: min(120px, 33%);
  box-sizing: border-box;
  margin: 0;
  /* 가장 좁은 PC 화면(가운데 503px)에서도 한 줄(16바이트)이 다 보이게 */
  padding: 6px;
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
  /* 찾은 바이트가 든 줄 */
  mark {
    color: inherit;
    background-color: var(--main-hover-color);
  }
`;

/** 이름 · 규칙 · 위치 · (단추) */
export const YARA_COLUMNS: Columns = [
  'minmax(140px, 2fr) minmax(140px, 3fr) minmax(140px, 3fr) calc(24px + 2 * var(--touch-row))',
  'minmax(120px, 1fr) minmax(120px, 1fr) minmax(100px, 1fr) calc(24px + 2 * var(--touch-row))',
  'minmax(90px, 1fr) minmax(90px, 1fr) calc(24px + 2 * var(--touch-row))',
];

/** 고른 파일의 일치 내용: 칸의 5분의 2까지만 (결과 줄이 보이게), 넘치면 이 안에서 스크롤 */
export const YaraBox = styled.div`
  padding: 5px 8px;
  border-bottom: 1px solid var(--main-line-color);
  flex-shrink: 1;
  /* 줄어도 경로와 규칙 이름은 보이게 (모자라면 칸 전체가 스크롤) */
  min-height: calc(72px + var(--touch-row));
  max-height: 40%;
  overflow-y: auto;

  ul {
    max-height: 170px;
  }
`;

/** 규칙 파일과 규칙을 쓰는 칸: 칸이 낮으면 쓰는 칸부터 줄이고 (단추는 보이게), 그래도 모자라면 스크롤 */
export const RulesBox = styled(YaraBox)`
  display: flex;
  flex-direction: column;
  max-height: none;

  > div {
    display: flex;
    flex-direction: column;
    min-height: 0;
  }
  > div > * {
    flex-shrink: 0;
  }
  > div > textarea {
    flex: 0 1 auto;
    min-height: 54px;
  }
`;
