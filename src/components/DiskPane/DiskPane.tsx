import React, { useRef } from 'react';
import { useTranslations } from 'next-intl';
import {
  ListContainer,
  ResizeHandle,
} from '@/components/DiskFileList/DiskFileList.styles';
import { useCenterView } from '@/contexts/CenterViewContext/CenterViewContext';

/**
 * 가운데 위 칸(디스크)의 틀: 파일 목록과 찾기 창들이 함께 쓰는 하나의 높이, 아래 끝을 끌어 바꿈
 * (무엇을 보이든, 안내 줄이 생겨도 칸 전체의 높이가 같아 아래의 탭 줄이 움직이지 않게)
 */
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
    <ListContainer ref={ref} aria-label={label} style={{ height: diskHeight }}>
      {children}
      <ResizeHandle
        role="separator"
        aria-orientation="horizontal"
        aria-label={t('resizeList')}
        // 내용이 짧아도 손잡이는 칸의 아래 끝에
        style={{ marginTop: 'auto' }}
        onPointerDown={(e) => resizeDisk(e, ref.current)}
      />
    </ListContainer>
  );
};

export default DiskPane;
