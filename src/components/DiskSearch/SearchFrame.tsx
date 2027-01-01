import React from 'react';
import { useTranslations } from 'next-intl';
import { useDisk } from '@/contexts/DiskContext/DiskContext';
import { useYara } from '@/contexts/YaraContext/YaraContext';
import { isExporting } from '@/hooks/useDiskExport';
import Select from '@/components/common/Select/Select';
import FoldButton from '@/components/TabWindow/FoldButton';
import DiskPane from '@/components/DiskPane/DiskPane';
import DiskNav from '@/components/DiskNav/DiskNav';
import type { PanelView } from '@/utils/diskViews';
import { CloseIcon } from '@/components/DiskIcons/DiskIcons';
import {
  HeaderBtn,
  ListHeader,
} from '@/components/DiskFileList/DiskFileList.styles';
import { HintBtn } from '@/components/DiskTree/DiskTree.styles';
import { Controls, Note, Spacer } from './DiskSearch.styles';
import { shownName } from '@/utils/shownName';

/** 이미지 전체를 보는 창들(찾기, 내용, 타임라인, YARA)의 머리와 틀 */
const SearchFrame: React.FC<{
  imageKey: string;
  view: PanelView;
  panelRef?: React.RefObject<HTMLElement | null>;
  /** 머리 오른쪽 (개수, 저장 단추) */
  actions: React.ReactNode;
  /** 찾는 조건 칸들 */
  controls: React.ReactNode;
  children: React.ReactNode;
}> = ({ imageKey, view, panelRef, actions, controls, children }) => {
  const t = useTranslations('diskExplorer');
  const {
    images,
    scans,
    cancelScan,
    retryScan,
    openSearch,
    exporting,
    outerOf,
  } = useDisk();
  const { imageScans } = useYara();
  // 창을 닫아도 이어지는 일이 이 색인을 기다릴 수 있음
  const needed =
    imageScans[imageKey]?.status === 'running' ||
    (isExporting(exporting) && exporting?.imageKey === imageKey);
  const scan = scans[imageKey];
  return (
    <DiskPane paneRef={panelRef} label={t('searchAll')}>
      <ListHeader>
        <DiskNav imageKey={imageKey} view={view} />
        <Spacer />
        {actions}
        <HeaderBtn
          type="button"
          title={t('closeSearch')}
          aria-label={t('closeSearch')}
          onClick={() => {
            if (!needed) cancelScan(imageKey);
            openSearch(null);
          }}
        >
          <CloseIcon />
        </HeaderBtn>
        <FoldButton pane="disk" />
      </ListHeader>

      <Controls>
        {images.length > 1 && (
          <Select
            label={t('searchImage')}
            value={imageKey}
            options={images
              .filter((i) => i.info || i.key === imageKey)
              .map((i) => ({
                value: i.key,
                // 다른 이미지 안에서 펼친 것이면 어디의 것인지도
                label: [outerOf(i.key)?.imageName, i.file.name]
                  .flatMap((name) => (name ? shownName(name) : []))
                  .join(' › '),
              }))}
            onChange={openSearch}
          />
        )}
        {controls}
      </Controls>

      {scan?.status === 'running' && (
        <Note role="status">
          {t(scan.check ? 'checking' : 'scanning', {
            count: scan.entries.toLocaleString(),
          })}
          <HintBtn type="button" onClick={() => cancelScan(imageKey)}>
            {t('scanCancel')}
          </HintBtn>
        </Note>
      )}
      {(scan?.status === 'failed' || scan?.status === 'cancelled') && (
        <Note $bad>
          {t(scan.status === 'failed' ? 'scanFailed' : 'scanCancelled')}
          <HintBtn type="button" onClick={() => retryScan(imageKey)}>
            {t('scanAgain')}
          </HintBtn>
        </Note>
      )}
      {children}
    </DiskPane>
  );
};

export default SearchFrame;
