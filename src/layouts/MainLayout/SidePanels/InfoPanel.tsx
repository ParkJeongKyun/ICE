import React from 'react';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import { useCenterView } from '@/contexts/CenterViewContext/CenterViewContext';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import FileInfoCollapse from '@/components/InfoCollapse/FileInfoCollapse/FileInfoCollapse';
import ImageInfoCollapse from '@/components/InfoCollapse/ImageInfoCollapse/ImageInfoCollapse';
import PeInfoCollapse from '@/components/InfoCollapse/PeInfoCollapse/PeInfoCollapse';
import DiskTree from '@/components/DiskTree/DiskTree';

const InfoPanel: React.FC<{
  /** 첫 화면: 보일 것이 없음 */
  idle: boolean;
}> = ({ idle }) => {
  const { config } = useConfig();
  const { activeData } = useTab();
  // 분석을 가운데에서 보고 있으면 여기에는 겹쳐 보이지 않음
  const centered = useCenterView().upper === 'analysis';
  const v = config.ui.panelVisibility.info;

  if (!v.enabled) return null;

  // 해당 엔진으로 분석된 탭에서만 엔진별 정보 표시
  const engines = activeData?.engines;

  return (
    <div>
      <DiskTree />
      {v.fileInfo && !idle && <FileInfoCollapse />}
      {v.imageInfo && engines?.image && <ImageInfoCollapse />}
      {v.peInfo && !centered && engines?.pe && <PeInfoCollapse />}
    </div>
  );
};

export default InfoPanel;
