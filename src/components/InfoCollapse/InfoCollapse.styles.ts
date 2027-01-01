import styled from 'styled-components';
import { CHECKER } from '@/constants/checker';

export const ContentDiv = styled.div`
  display: flex;
  gap: 5px;
  width: 100%;
`;

export const ThumbDiv = styled.div`
  width: 100%;
  text-align: center;
  align-items: center;
`;

export const Thumbnail = styled.img`
  max-width: 100%;
  max-height: 150px;
  border: 1px solid var(--main-line-color);
  background: ${CHECKER};
`;

export const CellHeaderDiv = styled.div`
  border-radius: 2px;
  text-align: left;
  font-size: 0.75rem;
  line-height: 1.3;
  flex: 0 0 35%;
  font-weight: 500;
  padding: 2px 5px;
  /* 칸이 좁아도 낱말 중간이 아니라 띄어쓰기에서 줄을 바꿈 (한 낱말이 너무 길 때만 자름) */
  word-break: keep-all;
  overflow-wrap: anywhere;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0px;
  &:hover {
    background-color: var(--main-hover-color);
  }
`;

export const CellBodyDiv = styled.div`
  border-radius: 2px;
  text-align: left;
  font-size: 0.75rem;
  line-height: 1.3;
  flex: 1;
  color: var(--ice-main-color);
  padding: 2px 5px;
  /* 낱말 사이에서 먼저 나누고 (시각의 +09:00이 쪼개지지 않게), 긴 해시나 경로만 중간에서 */
  overflow-wrap: anywhere;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0px;
  &:hover {
    background-color: var(--main-hover-color);
  }
`;

export const JumpButton = styled.button.attrs({ type: 'button' })`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  background: none;
  font: inherit;
  color: var(--main-color);
  cursor: pointer;
  opacity: 0.5;
  transition: opacity 0.2s ease;
  flex-shrink: 0;

  &:hover,
  &:focus-visible {
    opacity: 1;
    color: var(--ice-main-color);
  }
`;

/** 파일 정보 칸 안의 작은 글자 단추 (무결성 검증, 지도 보기, 북마크) */
export const InlineButton = styled.button.attrs({ type: 'button' })`
  padding: 1px 8px;
  border: 1px solid var(--ice-main-color);
  border-radius: 3px;
  background: none;
  color: var(--ice-main-color);
  font: inherit;
  font-size: 0.75rem;
  cursor: pointer;
  flex-shrink: 0;

  &:hover:not(:disabled) {
    background-color: var(--main-hover-color);
  }
  &:disabled {
    opacity: 0.5;
    cursor: default;
  }
`;

/** 검증 결과 (불일치·읽기 실패·덮어써진 파일은 눈에 띄게) */
export const VerifyResult = styled.span<{ $bad?: boolean }>`
  font-weight: 600;
  color: ${({ $bad }) =>
    $bad ? 'var(--ice-main-color-warning)' : 'var(--ice-main-color)'};
`;

/** 내용을 그대로 믿으면 안 되는 이유들: 한 줄에 하나씩, 이름만 강조 */
export const Reasons = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  color: var(--main-color);
  /* 문장이라 낱말 중간에서 끊지 않음 */
  word-break: keep-all;
  overflow-wrap: anywhere;
`;

export const NoDataMessage = styled.div`
  color: var(--main-color);
  opacity: 0.6;
  font-size: 0.75rem;
  /* 한글은 낱말 사이에서만 줄을 바꿈 ('…미리보기입 / 니다'가 되지 않게) */
  word-break: keep-all;
`;

export const ScrollableDataDiv = styled.div`
  width: 100%;
  max-height: 150px;
  overflow-y: auto;
  overflow-x: hidden;
  padding-right: 5px;
  word-break: break-all;
  font-size: 0.75rem;
  line-height: 1.3;
  display: block;

  &::-webkit-scrollbar {
    display: block !important;
    width: 10px !important;
  }

  &::-webkit-scrollbar-thumb {
    background-color: var(--scrollbar-color);
    transition: background-color 0.2s;

    &:hover {
      background-color: var(--scrollbar-color-hover);
    }
  }
`;

/** 표도 이름·값 줄(ContentDiv)과 같은 글자 크기와 줄 높이로 */
export const SectionTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.75rem;
  line-height: 1.3;

  th,
  td {
    padding: 2px 5px;
    text-align: left;
    /* 숫자는 중간에서 끊지 않고, 긴 이름만 끊음 */
    overflow-wrap: break-word;
  }
  td:first-child {
    /* 섹션 이름(8자까지)은 한 줄에 */
    min-width: 4.6em;
    overflow-wrap: anywhere;
  }
  th {
    padding: 4px 5px;
    border-bottom: 1px dashed var(--main-line-color);
    font-size: 0.72rem;
    font-weight: 700;
    color: var(--main-color-reverse);
  }
  td {
    color: var(--ice-main-color);
  }
  /* 첫 칸은 이름 */
  td:first-child {
    font-weight: 500;
    color: var(--main-color);
  }
  /* 위치로 가는 단추 */
  td:last-child:has(button) {
    width: 24px;
  }
  tbody tr:hover {
    background-color: var(--main-hover-color);
  }

  /* 휴대폰: 여러 칸이 한 줄에 들어가게 */
  @media (max-width: 640px) {
    font-size: 11px;

    th,
    td {
      padding-inline: 4px;
    }
  }
`;

/** 접어 둔 시각들 */
export const NameTimes = styled.details`
  summary {
    padding: 3px 0;
    text-align: left;
    font-size: 0.72rem;
    color: var(--main-color-reverse);
    cursor: pointer;
  }
`;

/** 묶음마다 붙는 작은 제목 */
export const SubHeader = styled.div`
  margin: 8px 0 4px;
  padding: 4px 5px;
  border-bottom: 1px dashed var(--main-line-color);
  font-size: 0.72rem;
  font-weight: 700;
  text-align: left;
  color: var(--main-color-reverse);

  &:first-child {
    margin-top: 0;
  }
`;

// === PE 정보 ===

/** 해시, 일련번호, 경로는 글자 폭이 같은 글꼴로 */
export const PeValueDiv = styled(CellBodyDiv)<{ $mono?: boolean }>`
  ${({ $mono }) => $mono && 'font-family: monospace;'}
`;

export const ToneText = styled.span<{ $tone: 'danger' | 'success' }>`
  font-weight: 700;
  color: ${({ $tone }) =>
    $tone === 'danger'
      ? 'var(--ice-main-color-error)'
      : 'var(--ice-main-color-success)'};
`;

export const ValueList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

/** 눈여겨볼 점 한 줄 */
export const AnomalyItem = styled.div`
  padding: 2px 5px;
  font-size: 0.75rem;
  line-height: 1.3;
  text-align: left;
  color: var(--ice-main-color-warning);
`;

/** 라이브러리에서 가져다 쓰는 함수 이름들 (이름마다 칸을 띄워 이어 씀) */
export const ImportNames = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 1px 14px;
`;

export const CertificateItem = styled.div`
  &:not(:last-child) {
    margin-bottom: 8px;
    padding-bottom: 8px;
    border-bottom: 1px dashed var(--main-line-color);
  }
`;
