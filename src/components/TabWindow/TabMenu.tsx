import React from 'react';
import { useTranslations } from 'next-intl';
import ContextMenu from '@/components/common/ContextMenu/ContextMenu';
import { useProcess } from '@/contexts/ProcessContext/ProcessContext';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import type { TabKey } from '@/types';

export interface TabMenuPlace {
  tab: TabKey;
  x: number;
  y: number;
}

/** 탭 메뉴: 닫기, 다른 탭 닫기, 오른쪽 탭 닫기, 모두 닫기 (닫아도 탐색기에는 남음) */
const TabMenu: React.FC<{
  place: TabMenuPlace;
  /** 고른 탭들을 닫음 */
  close: (keys: TabKey[]) => void;
  /** 메뉴를 닫음 */
  onClose: () => void;
}> = ({ place: { tab, x, y }, close, onClose }) => {
  const t = useTranslations('tabMenu');
  const { tabOrder } = useTab();
  const { isProcessing } = useProcess();

  const items: [label: string, keys: TabKey[]][] = [
    [t('close'), [tab]],
    [t('closeOthers'), tabOrder.filter((k) => k !== tab)],
    [t('closeRight'), tabOrder.slice(tabOrder.indexOf(tab) + 1)],
    [t('closeAll'), tabOrder],
  ];

  return (
    <ContextMenu
      x={x}
      y={y}
      label={t('title')}
      onClose={onClose}
      items={items.map(([label, keys]) => ({
        label,
        disabled: isProcessing || keys.length === 0,
        onSelect: () => close(keys),
      }))}
    />
  );
};

export default TabMenu;
