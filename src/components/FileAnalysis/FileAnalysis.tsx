'use client';

import React, { useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { PlainCollapse } from '@/components/common/Collapse/Collapse';
import {
  ListContainer,
  ListHeader,
  PathRow,
  ResizeHandle,
} from '@/components/DiskFileList/DiskFileList.styles';
import DiskNav from '@/components/DiskNav/DiskNav';
import { ViewBtn, ViewTabs } from '@/components/DiskSearch/DiskSearch.styles';
import PeBasicCollapse from '@/components/InfoCollapse/PeInfoCollapse/sub/PeBasicCollapse';
import PeDirectoriesCollapse from '@/components/InfoCollapse/PeInfoCollapse/sub/PeDirectoriesCollapse';
import PeHeadersCollapse from '@/components/InfoCollapse/PeInfoCollapse/sub/PeHeadersCollapse';
import PeImportsExportsCollapse from '@/components/InfoCollapse/PeInfoCollapse/sub/PeImportsExportsCollapse';
import PeSectionsCollapse from '@/components/InfoCollapse/PeInfoCollapse/sub/PeSectionsCollapse';
import PeSecurityTlsCollapse from '@/components/InfoCollapse/PeInfoCollapse/sub/PeSecurityTlsCollapse';
import { useCenterView } from '@/contexts/CenterViewContext/CenterViewContext';
import { useDisk } from '@/contexts/DiskContext/DiskContext';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import { useResizableHeight } from '@/hooks/useResizableHeight';
import type { PeInfo } from '@/types';
import { Body } from './FileAnalysis.styles';

const PE_PARTS: {
  id:
    | 'summary'
    | 'headers'
    | 'sections'
    | 'directories'
    | 'imports'
    | 'signing';
  part: React.ReactNode;
  /** 보여 줄 것이 있는지 */
  has: (pe: PeInfo) => boolean;
}[] = [
  { id: 'summary', part: <PeBasicCollapse />, has: () => true },
  { id: 'headers', part: <PeHeadersCollapse />, has: () => true },
  {
    id: 'sections',
    part: <PeSectionsCollapse />,
    has: (pe) => !!pe.sections?.length,
  },
  {
    id: 'directories',
    part: <PeDirectoriesCollapse />,
    has: (pe) => !!pe.dataDirectories?.length,
  },
  {
    id: 'imports',
    part: <PeImportsExportsCollapse />,
    has: (pe) => !!pe.imports?.length || !!pe.exports?.length,
  },
  { id: 'signing', part: <PeSecurityTlsCollapse />, has: () => true },
];

/** 가운데 위 칸에서 보는 지금 파일의 분석 (실행 파일) */
const FileAnalysis: React.FC = () => {
  const t = useTranslations('fileAnalysis');
  const { activeData } = useTab();
  const { upper, analysis } = useCenterView();
  const { images } = useDisk();
  const { height, startResize } = useResizableHeight(
    'ice_analysis_height',
    120,
    340
  );
  const body = useRef<HTMLDivElement>(null);
  // 다른 실행 파일을 열어도 보던 부분으로 (여러 파일을 견줄 때)
  const [part, setPart] = useState<(typeof PE_PARTS)[number]['id']>('summary');
  if (upper !== 'analysis' || !analysis) return null;

  const pe = activeData?.peData;
  const parts = pe ? PE_PARTS.filter((p) => p.has(pe)) : [];
  const shown = parts.find((p) => p.id === part) ?? parts[0];
  // 꺼낸 이미지가 아직 탐색기에 있으면 그 이미지를 보는 다른 창으로도
  const source = images.find((i) => i.key === activeData?.diskSource?.imageKey);
  const menu = analysis === 'pe' && (
    <ViewTabs>
      {parts.map(({ id }) => (
        <ViewBtn
          key={id}
          type="button"
          aria-pressed={id === shown?.id}
          onClick={() => {
            setPart(id);
            body.current?.scrollTo(0, 0);
          }}
        >
          {t(id)}
        </ViewBtn>
      ))}
    </ViewTabs>
  );

  return (
    <ListContainer aria-label={t(analysis)}>
      {source && (
        <ListHeader>
          <DiskNav imageKey={source.key} view="own" />
        </ListHeader>
      )}
      {menu &&
        (source ? <PathRow>{menu}</PathRow> : <ListHeader>{menu}</ListHeader>)}
      <Body ref={body} data-fill style={{ height }}>
        <PlainCollapse>{shown?.part}</PlainCollapse>
      </Body>
      <ResizeHandle
        role="separator"
        aria-orientation="horizontal"
        aria-label={t('resize')}
        onPointerDown={(ev) => startResize(ev, body.current)}
      />
    </ListContainer>
  );
};

export default FileAnalysis;
