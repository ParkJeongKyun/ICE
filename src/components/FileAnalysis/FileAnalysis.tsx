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
import { useDisk } from '@/contexts/DiskContext/DiskContext';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import { useResizableHeight } from '@/hooks/useResizableHeight';
import type { PeInfo, TabData } from '@/types';
import { isValidLocation } from '@/utils/getAddress';
import { Body } from './FileAnalysis.styles';

type PartId =
  | 'summary'
  | 'headers'
  | 'sections'
  | 'directories'
  | 'imports'
  | 'signing'
  | 'tags'
  | 'map'
  | 'structure'
  | 'text';
interface Part<T> {
  id: PartId;
  part: React.ReactNode;
  /** 보여 줄 것이 있는지 */
  has: (data: T) => boolean;
}

const PE_PARTS: Part<PeInfo>[] = [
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

type OpenFile = TabData[string];
const IMAGE_PARTS: Part<OpenFile>[] = [
  { id: 'tags', part: <ExifTagsCollapse />, has: (tab) => !!tab.exifInfo },
  {
    id: 'map',
    part: <MapCollapse />,
    // 좌표가 있거나, 있는데 읽지 못한 이유가 있을 때
    has: ({ exifInfo }) =>
      !!exifInfo?.location?.problem ||
      isValidLocation(exifInfo?.location?.lat, exifInfo?.location?.lng),
  },
  {
    id: 'structure',
    part: (
      <PlainCollapse titled>
        <ExifInfoCollapse />
        <IfdInfoCollapse />
      </PlainCollapse>
    ),
    has: (tab) => !!tab.exifInfo,
  },
  {
    id: 'text',
    part: (
      <PlainCollapse titled>
        <TextChunksCollapse />
      </PlainCollapse>
    ),
    has: (tab) => !!tab.textChunkData,
  },
];

/** 가운데 위 칸에서 보는 지금 파일의 분석 (실행 파일, 사진) */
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
  // 같은 종류의 다른 파일을 열어도 보던 부분으로 (여러 파일을 견줄 때)
  const [part, setPart] = useState<PartId>('summary');
  if (upper !== 'analysis' || !analysis) return null;

  const pe = activeData.peData;
  const parts: Pick<Part<never>, 'id' | 'part'>[] = pe
    ? PE_PARTS.filter((p) => p.has(pe))
    : IMAGE_PARTS.filter((p) => p.has(activeData));
  const shown = parts.find((p) => p.id === part) ?? parts[0];
  // 꺼낸 이미지가 아직 탐색기에 있으면 그 이미지를 보는 다른 창으로도
  const source = images.find((i) => i.key === activeData?.diskSource?.imageKey);
  const menu = (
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
      {source ? <PathRow>{menu}</PathRow> : <ListHeader>{menu}</ListHeader>}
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
