import React, { useLayoutEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { useProcess } from '@/contexts/ProcessContext/ProcessContext';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import type { TabKey } from '@/types';
import { Menu } from './TabWindow.styles';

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
  const ref = useRef<HTMLDivElement>(null);
  // 메뉴를 열기 전에 초점이 있던 곳
  const before = useRef<HTMLElement | null>(null);

  // 화면 밖으로 나가지 않게 놓고, 키보드로 고를 수 있게 초점을 옮김
  useLayoutEffect(() => {
    const menu = ref.current!;
    before.current ??= document.activeElement as HTMLElement | null;
    const { width, height } = menu.getBoundingClientRect();
    menu.style.left = `${Math.max(0, Math.min(x, window.innerWidth - width - 4))}px`;
    menu.style.top = `${Math.max(0, Math.min(y, window.innerHeight - height - 4))}px`;
    menu.focus();
  }, [x, y]);

  const items: [label: string, keys: TabKey[]][] = [
    [t('close'), [tab]],
    [t('closeOthers'), tabOrder.filter((k) => k !== tab)],
    [t('closeRight'), tabOrder.slice(tabOrder.indexOf(tab) + 1)],
    [t('closeAll'), tabOrder],
  ];

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape' || e.key === 'Tab') {
      e.preventDefault();
      e.stopPropagation();
      onClose();
      // 뗄 때(effect 정리) 되돌리면 개발 모드에서는 뜨자마자 초점을 잃어 닫힘
      before.current?.focus();
      return;
    }
    const buttons = [
      ...ref.current!.querySelectorAll<HTMLElement>('button:enabled'),
    ];
    const at = buttons.indexOf(document.activeElement as HTMLElement);
    const next = {
      ArrowDown: at + 1,
      ArrowUp: at < 0 ? -1 : at - 1,
      Home: 0,
      End: -1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    buttons.at(next % buttons.length)?.focus();
  };

  return (
    <Menu
      ref={ref}
      role="menu"
      aria-label={t('title')}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      // 누르는 동안 초점이 빠져 메뉴가 먼저 닫히지 않게 (Safari는 단추에 초점을 주지 않음)
      onMouseDown={(e) => e.preventDefault()}
      onContextMenu={(e) => e.preventDefault()}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) onClose();
      }}
    >
      {items.map(([label, keys]) => (
        <button
          key={label}
          type="button"
          role="menuitem"
          tabIndex={-1}
          disabled={isProcessing || keys.length === 0}
          onClick={() => {
            onClose();
            close(keys);
          }}
        >
          {label}
        </button>
      ))}
    </Menu>
  );
};

export default TabMenu;
