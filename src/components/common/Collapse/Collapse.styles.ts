import styled from 'styled-components';
import { buttonReset } from '@/components/common/Btn/buttonReset';

export const CollapseContainer = styled.div``;

export const CollapseHeader = styled.button.attrs({ type: 'button' })`
  ${buttonReset}
  display: flex;
  align-items: center;
  box-sizing: border-box;
  height: 26px;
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
