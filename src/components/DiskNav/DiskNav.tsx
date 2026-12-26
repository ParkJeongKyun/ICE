import React from 'react';
import { useTranslations } from 'next-intl';
import { ViewBtn, ViewTabs } from '@/components/DiskSearch/DiskSearch.styles';
import { useDisk } from '@/contexts/DiskContext/DiskContext';
import type { PanelView } from '@/utils/diskViews';

/** 디스크 이미지를 보는 방법들: 파일 목록, 이미지 전체에서 찾기, YARA */
const DiskNav: React.FC<{
  imageKey: string;
  /** 지금 보이는 창 (files: 파일 목록) */
  view: PanelView | 'files';
}> = ({ imageKey, view }) => {
  const t = useTranslations('diskExplorer');
  const { openSearch, openFiles } = useDisk();
  const go = (next: PanelView) => () => openSearch(imageKey, next);
  const items: [label: string, on: boolean, open: () => void][] = [
    [t('files'), view === 'files', () => openFiles(imageKey)],
    [t('search'), view === 'search', go('search')],
    [t('contents'), view === 'contents', go('contents')],
    [t('timeline'), view === 'timeline', go('timeline')],
    [t('yara'), view === 'yara', go('yara')],
  ];
  return (
    <ViewTabs>
      {items.map(([label, on, open]) => (
        <ViewBtn key={label} type="button" aria-pressed={on} onClick={open}>
          {label}
        </ViewBtn>
      ))}
    </ViewTabs>
  );
};

export default DiskNav;
