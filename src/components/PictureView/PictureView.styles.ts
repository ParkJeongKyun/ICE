import styled from 'styled-components';
import { CHECKER } from '@/constants/checker';

export const Frame = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 120px;
`;

export const Info = styled.span<{ $bad?: boolean }>`
  font-size: 0.7rem;
  white-space: nowrap;
  color: ${({ $bad }) =>
    $bad ? 'var(--ice-main-color-warning)' : 'var(--main-color-reverse)'};
`;

/** 좁으면 단추들이 함께 다음 줄로 */
export const Tools = styled.div`
  display: flex;
  gap: 8px;
  margin-left: auto;
`;

/** 그림이 칸보다 크면 밀어서 봄 */
export const Stage = styled.div`
  flex: 1 1 0;
  min-height: 0;
  overflow: auto;
  display: flex;
  outline: none;

  &:focus-visible {
    box-shadow: inset 0 0 0 1px var(--ice-main-color);
  }

  img {
    /* 작으면 가운데, 크면 왼쪽 위부터 잘리지 않게 */
    margin: auto;
    flex-shrink: 0;
    background: ${CHECKER};
  }
`;

export const Message = styled.div`
  margin: auto;
  padding: 10px;
  text-align: center;
  font-size: 0.75rem;
  color: var(--main-color-reverse);
`;
