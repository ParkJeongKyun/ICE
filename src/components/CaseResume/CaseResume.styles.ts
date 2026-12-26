import styled from 'styled-components';
import { buttonReset } from '@/components/common/Btn/buttonReset';

export const Bar = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 8px;
  flex-shrink: 0;
  max-height: 30%;
  overflow: auto;
  padding: 4px 8px;
  border-bottom: 1px solid var(--main-line-color);
  font-size: 0.75rem;

  > div {
    flex: 1;
    min-width: 0;
  }
`;

export const Item = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 8px;
  padding: 2px 0;
`;

export const About = styled.span`
  text-align: left;
  overflow-wrap: anywhere;
`;

export const Close = styled.button`
  ${buttonReset}
  display: flex;
  padding: 5px;
  color: var(--main-color);
  cursor: pointer;
`;
