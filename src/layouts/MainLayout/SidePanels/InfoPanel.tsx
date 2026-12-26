import React from 'react';
import { useCenterView } from '@/contexts/CenterViewContext/CenterViewContext';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import FileInfoCollapse from '@/components/InfoCollapse/FileInfoCollapse/FileInfoCollapse';
import ExifThumbnailCollapse from '@/components/InfoCollapse/ImageInfoCollapse/sub/ExifThumbnailCollapse';
import ImageInfoCollapse from '@/components/InfoCollapse/ImageInfoCollapse/ImageInfoCollapse';
import PeInfoCollapse from '@/components/InfoCollapse/PeInfoCollapse/PeInfoCollapse';
import DiskTree from '@/components/DiskTree/DiskTree';

/** 왼쪽: 탐색기, 파일 정보, 썸네일 (분석은 가운데에서, 좁은 화면에서만 여기에) */
const InfoPanel: React.FC<{
  /** 첫 화면: 보일 것이 없음 */
  idle: boolean;
}> = ({ idle }) => {
  const { analysis, narrow, upper } = useCenterView();
  const { activeData } = useTab();
  const below = narrow && upper !== 'analysis' ? analysis : null;
  return (
    <div>
      <DiskTree />
      {!idle && <FileInfoCollapse />}
      {/* 사진은 어디서 열었든 늘 같은 자리에 (디스크의 목록에서 넘겨 볼 때도) */}
      {!narrow && activeData?.exifInfo?.thumbnail && <ExifThumbnailCollapse />}
      {below === 'image' && <ImageInfoCollapse />}
      {below === 'pe' && <PeInfoCollapse />}
    </div>
  );
};

export default InfoPanel;
