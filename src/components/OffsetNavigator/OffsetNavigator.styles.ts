import styled from 'styled-components';

export const NavigatorContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 0px;
  padding: 0px;
  height: 100%;
  flex-shrink: 1;
  min-width: 60px;
  max-width: 180px;
  margin-left: auto;
  overflow: hidden;
`;

export const NavigatorInput = styled.input`
  flex: 1;
  min-width: 20px;
  max-width: 120px;
  width: 100%;
  color: var(--main-color);
  background-color: var(--main-bg-color);
  border: none;
  border-bottom: 1px solid var(--main-line-color);
  box-sizing: border-box;
  font-size: 0.75rem;
  // min-height: 25px;
  &:disabled {
    opacity: 0.5;
  }
  &:focus,
  &:hover:enabled {
    outline: none;
    background-color: var(--main-hover-color-primary);
  }

  &::placeholder {
    font-size: 0.65rem;
    opacity: 0.5;
  }
`;
