import React from 'react';
import styled from 'styled-components';
import Tooltip from '../Tooltip/Tooltip';

/** 아이콘이나 짧은 글자만 있는 단추 (글 옆에 놓는 작은 것) */
export const PlainIconButton = styled.button.attrs({ type: 'button' })`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  padding: calc(2px + var(--touch-row) / 2);
  border: none;
  border-radius: 2px;
  background: none;
  color: var(--main-color);
  font: inherit;
  font-size: 0.65rem;
  opacity: 0.6;
  cursor: pointer;
  transition: opacity 0.2s ease;

  &:hover:not(:disabled),
  &:focus-visible {
    opacity: 1;
    color: var(--ice-main-color);
  }
  &:disabled {
    opacity: 0.25;
    cursor: default;
  }
`;

/** 설명(툴팁)이 이름을 겸하는 아이콘 단추 */
const IconButton: React.FC<
  { label: string } & React.ButtonHTMLAttributes<HTMLButtonElement>
> = ({ label, ...props }) => (
  <Tooltip text={label}>
    <PlainIconButton aria-label={label} {...props} />
  </Tooltip>
);

export default IconButton;
