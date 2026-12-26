import styled from 'styled-components';
import { buttonReset } from '@/components/common/Btn/buttonReset';

export const CollapseContainer = styled.div``;

export const CollapseHeader = styled.button.attrs({ type: 'button' })`
  ${buttonReset}
  display: flex;
  align-items: center;
  box-sizing: border-box;
  height: calc(26px + var(--touch-bar));
  padding: 0px 15px 0px 15px;
  width: 100%;
  cursor: pointer;
  border-bottom: 1px solid var(--main-line-color);
  &:hover {
    background-color: var(--main-hover-color);
  }
  user-select: none;
`;

export const CollapsIconDiv = styled.span`
  display: flex;
  align-items: center;
`;

export const Title = styled.span`
  font-weight: 600;
  font-size: 0.8rem;
  margin-left: 10px;
  overflow: hidden;
  white-space: nowrap;
  word-break: break-all;
  text-overflow: ellipsis;
`;

export const CollapseContent = styled.div<{
  $removePadding?: boolean;
}>`
  padding: ${({ $removePadding }) => ($removePadding ? '0' : '10px')};
  border-bottom: 1px solid var(--main-line-color);
  overflow: hidden;
  text-overflow: ellipsis;
`;

/** 접는 줄 없이 내용만 (아래 선은 담은 칸이 그음: 여기서도 그으면 두 줄로 보임) */
export const PlainContent = styled(CollapseContent)`
  border-bottom: none;
`;

/** 접는 줄 대신 쓰는 작은 제목 (분석 안의 작은 제목 SubHeader와 같은 모양) */
export const PlainTitle = styled.h3<{ $inset?: boolean }>`
  margin: ${({ $inset }) => ($inset ? '0 10px 4px' : '0 0 4px')};
  padding: 4px 5px;
  border-bottom: 1px dashed var(--main-line-color);
  font-size: 0.72rem;
  font-weight: 700;
  text-align: left;
  color: var(--main-color-reverse);
`;
