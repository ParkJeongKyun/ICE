'use client';

import React, { useRef } from 'react';
import { useTranslations } from 'next-intl';
import { PlainCollapse } from '@/components/common/Collapse/Collapse';
import {
  ListContainer,
  ResizeHandle,
} from '@/components/DiskFileList/DiskFileList.styles';
import ExifInfoCollapse from '@/components/InfoCollapse/ImageInfoCollapse/sub/ExifInfoCollapse';
import ExifTagsCollapse from '@/components/InfoCollapse/ImageInfoCollapse/sub/ExifTagsCollapse';
import IfdInfoCollapse from '@/components/InfoCollapse/ImageInfoCollapse/sub/IfdInfoCollapse';
import MapCollapse from '@/components/InfoCollapse/ImageInfoCollapse/sub/MapCollapse';
import TextChunksCollapse from '@/components/InfoCollapse/ImageInfoCollapse/sub/TextChunksCollapse';
import PeBasicCollapse from '@/components/InfoCollapse/PeInfoCollapse/sub/PeBasicCollapse';
import PeDirectoriesCollapse from '@/components/InfoCollapse/PeInfoCollapse/sub/PeDirectoriesCollapse';
import PeHeadersCollapse from '@/components/InfoCollapse/PeInfoCollapse/sub/PeHeadersCollapse';
import PeImportsExportsCollapse from '@/components/InfoCollapse/PeInfoCollapse/sub/PeImportsExportsCollapse';
import PeSectionsCollapse from '@/components/InfoCollapse/PeInfoCollapse/sub/PeSectionsCollapse';
import PeSecurityTlsCollapse from '@/components/InfoCollapse/PeInfoCollapse/sub/PeSecurityTlsCollapse';
import { useCenterView } from '@/contexts/CenterViewContext/CenterViewContext';
import { useResizableHeight } from '@/hooks/useResizableHeight';
import type { PartId } from '@/utils/fileParts';
import { Body } from './FileAnalysis.styles';

const PARTS: Record<PartId, React.ReactNode> = {
  summary: <PeBasicCollapse />,
  headers: <PeHeadersCollapse />,
  sections: <PeSectionsCollapse />,
  directories: <PeDirectoriesCollapse />,
  imports: <PeImportsExportsCollapse />,
  signing: <PeSecurityTlsCollapse />,
  tags: <ExifTagsCollapse />,
  map: <MapCollapse />,
  structure: (
    <PlainCollapse titled>
      <ExifInfoCollapse />
      <IfdInfoCollapse />
    </PlainCollapse>
  ),
  text: (
    <PlainCollapse titled>
      <TextChunksCollapse />
    </PlainCollapse>
  ),
};

/** 아래 칸에서 고른 분석 (헥스와 함께 보면 위쪽에, 아니면 칸 전체에) */
const FileAnalysis: React.FC = () => {
  const t = useTranslations('fileAnalysis');
  const { view, part, together } = useCenterView();
  const { height, startResize } = useResizableHeight(
    'ice_analysis_height',
    120,
    340
  );
  const body = useRef<HTMLDivElement>(null);
  if (view === 'list' || part === 'hex') return null;
  return (
    <ListContainer
      aria-label={t('title')}
      // 혼자 있으면 바로 아래가 상태 표시줄이라 선이 두 줄이 되지 않게
      style={
        together
          ? undefined
          : { flex: '1 1 0', maxHeight: 'none', borderBottom: 'none' }
      }
    >
      {/* 부분을 바꾸면 맨 위부터 */}
      <Body
        key={part}
        ref={body}
        style={together ? { height } : { flex: '1 1 0' }}
      >
        <PlainCollapse>{PARTS[part]}</PlainCollapse>
      </Body>
      {together && (
        <ResizeHandle
          role="separator"
          aria-orientation="horizontal"
          aria-label={t('resize')}
          onPointerDown={(ev) => startResize(ev, body.current)}
        />
      )}
    </ListContainer>
  );
};

export default FileAnalysis;
