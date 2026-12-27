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
/** 손잡이는 늘 칸의 아래 끝에 (내용이 칸보다 길어 잘려도 높이를 다시 키울 수 있게) */
const Pane = styled(ListContainer)`
  position: relative;

  @media ${COARSE} {
    /* 손잡이 자리. 높이에 포함해 끌기 시작할 때 잰 높이와 적용하는 높이가 같게 */
    box-sizing: border-box;
    padding-bottom: 15px;
  }
`;
const Handle = styled(ResizeHandle)`
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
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
