'use client';

import React from 'react';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import { partsOf } from '@/utils/fileParts';
import ExifThumbnailCollapse from './sub/ExifThumbnailCollapse';
import MapCollapse from './sub/MapCollapse';
import ExifInfoCollapse from './sub/ExifInfoCollapse';
import IfdInfoCollapse from './sub/IfdInfoCollapse';
import ExifTagsCollapse from './sub/ExifTagsCollapse';
import TextChunksCollapse from './sub/TextChunksCollapse';

/** 좁은 화면의 정보 칸: 볼 것이 있는 묶음만 (가운데의 분석 탭과 같게) */
const ImageInfoCollapse: React.FC = () => {
  const { activeData } = useTab();
  const parts = partsOf(activeData);
  return (
    <>
      {activeData?.exifInfo?.thumbnail && <ExifThumbnailCollapse />}
      {parts.includes('map') && <MapCollapse />}
      {parts.includes('structure') && (
        <>
          <ExifInfoCollapse />
          <IfdInfoCollapse />
        </>
      )}
      {parts.includes('tags') && <ExifTagsCollapse />}
      {parts.includes('text') && <TextChunksCollapse />}
    </>
  );
};

export default React.memo(ImageInfoCollapse);
