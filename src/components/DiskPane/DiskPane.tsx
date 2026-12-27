import React, { useRef } from 'react';
import { useTranslations } from 'next-intl';
import styled from 'styled-components';
import {
  ListContainer,
  ResizeHandle,
} from '@/components/DiskFileList/DiskFileList.styles';
import { COARSE } from '@/constants/touch';
import { useCenterView } from '@/contexts/CenterViewContext/CenterViewContext';

/**
 * 가운데 위 칸(디스크)의 틀: 파일 목록과 찾기 창들이 함께 쓰는 하나의 높이, 아래 끝을 끌어 바꿈
 * (무엇을 보이든, 안내 줄이 생겨도 칸 전체의 높이가 같아 아래의 탭 줄이 움직이지 않게)
 */
const Pane = styled(ListContainer)`
  /* 테두리를 높이에 포함 (끌기 시작할 때 잰 높이와 적용하는 높이가 같게) */
  box-sizing: border-box;
  /* 조건·안내·자세한 내용이 칸보다 길면 칸 안에서 스크롤 (잘려서 닿을 수 없게 되지 않게) */
  overflow: hidden auto;
`;
/** 손잡이는 늘 칸의 아래 끝에: 내용이 짧으면 아래로 밀고, 길어서 스크롤돼도 붙어 있음 */
const Handle = styled(ResizeHandle)`
  position: sticky;
  bottom: 0;
  margin-top: auto;

  @media ${COARSE} {
    background: var(--main-bg-color);
  }
`;

const DiskPane: React.FC<{
  label: string;
  paneRef?: React.RefObject<HTMLElement | null>;
  children: React.ReactNode;
}> = ({ label, paneRef, children }) => {
  const t = useTranslations('diskExplorer');
  const { diskHeight, resizeDisk } = useCenterView();
  const own = useRef<HTMLElement>(null);
  const ref = paneRef ?? own;
  return (
    <Pane ref={ref} aria-label={label} style={{ height: diskHeight }}>
      {children}
      <Handle
        role="separator"
        aria-orientation="horizontal"
        aria-label={t('resizeList')}
        onPointerDown={(e) => resizeDisk(e, ref.current)}
      />
    </Pane>
  );
};

export default DiskPane;
