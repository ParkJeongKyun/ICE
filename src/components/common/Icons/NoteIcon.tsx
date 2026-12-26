import React from 'react';

interface SvgIconProps {
  width?: number;
  height?: number;
  color?: string;
}

const NoteIcon: React.FC<SvgIconProps> = ({
  width = 18,
  height = 18,
  color = 'currentColor',
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={width}
    height={height}
    viewBox="0 0 24 24"
    strokeWidth="1.5"
    stroke={color}
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path stroke="none" d="M0 0h24v24H0z" fill="none" />
    <path d="M5 4h14a1 1 0 0 1 1 1v9l-6 6h-9a1 1 0 0 1 -1 -1v-14a1 1 0 0 1 1 -1z" />
    <path d="M14 20v-5a1 1 0 0 1 1 -1h5" />
    <path d="M8 9h8" />
    <path d="M8 13h3" />
  </svg>
);

export default NoteIcon;
