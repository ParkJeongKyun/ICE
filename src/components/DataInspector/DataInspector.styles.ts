import styled from 'styled-components';
import { buttonReset } from '@/components/common/Btn/buttonReset';

export {
  ContentDiv,
  CellHeaderDiv,
  CellBodyDiv,
  JumpButton,
} from '@/components/InfoCollapse/InfoCollapse.styles';

export const NotSelectedDiv = styled.div`
  font-weight: 600;
  font-size: 0.8rem;
  color: var(--ice-main-color);
  padding: 10px 0;
  border-top: 1px solid var(--main-line-color);
`;

export const EndianRadioGroup = styled.div`
  display: flex;
  align-items: stretch;
  justify-content: stretch;
  gap: 0px;
  user-select: none;
  width: 100%;
  > * {
    flex: 1;
  }
`;

export const EndianButton = styled.button.attrs({ type: 'button' })<{
  $active: boolean;
}>`
  ${buttonReset}
  box-sizing: border-box;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.7rem;
  font-weight: 600;
  padding: calc(3px + var(--touch-row) / 3) 0px;
  color: var(--main-color);
  opacity: ${(props) => (props.$active ? 1 : 0.4)};
  cursor: pointer;
  transition: all 0.2s ease;
  outline: none;

  border-top: 1px solid var(--main-line-color);

  &:hover {
    opacity: 1;
    color: var(--ice-main-color);
    background-color: var(--main-hover-color);
  }
`;

export const SectionDiv = styled.div`
  padding: 5px 0px;
  border-top: 1px solid var(--main-line-color);
`;
