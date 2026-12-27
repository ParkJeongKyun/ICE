import React, {
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  CloseBtn,
  Tab,
  TabLabel,
  EmptyNote,
  MoreBtn,
  TabContentContainer,
  TabWindowContainer,
  TabRow,
  TabsContainer,
} from './TabWindow.styles';
import { InlineButton } from '@/components/InfoCollapse/InfoCollapse.styles';
import { useRefs } from '@/contexts/RefContext/RefContext';
import TabMenu, { type TabMenuPlace } from './TabMenu';
import FileBar from './FileBar';
import FoldButton from './FoldButton';
import FileAnalysis from '@/components/FileAnalysis/FileAnalysis';
import { useCenterView } from '@/contexts/CenterViewContext/CenterViewContext';
import XIcon from '@/components/common/Icons/XIcon';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import { TabKey } from '@/types';
import { useProcess } from '@/contexts/ProcessContext/ProcessContext';
import { useTranslations } from 'next-intl';
import DiskBreadcrumb from '@/components/DiskBreadcrumb/DiskBreadcrumb';
import DiskFileList from '@/components/DiskFileList/DiskFileList';
import DiskNav from '@/components/DiskNav/DiskNav';
import { ListHeader } from '@/components/DiskFileList/DiskFileList.styles';
import { Spacer } from '@/components/DiskSearch/DiskSearch.styles';
import DiskSearch from '@/components/DiskSearch/DiskSearch';
import { shownName } from '@/utils/shownName';

const TabWindow: React.FC = () => {
  const { isProcessing } = useProcess();
  const { menuBtnZoneRef } = useRefs();
  const t = useTranslations();
  const { view, disk, part, together } = useCenterView();
  const tabsContainerRef = useRef<HTMLDivElement>(null);
  const {
    tabData,
    activeKey,
    setActiveKey,
    activeData,
    isEmpty,
    closeTabs,
    tabOrder,
    reorderTabs,
  } = useTab();

  const [menu, setMenu] = useState<TabMenuPlace | null>(null);
  const closeMenu = useCallback(() => setMenu(null), []);
  // 여기서 닫아 초점이 사라지면 보고 있는 탭으로 (탐색기에서 제거한 것은 탐색기가 맡음)
  const closedHere = useRef(false);
  const close = useCallback(
    (keys: TabKey[]) => {
      closedHere.current = true;
      setMenu(null);
      closeTabs(keys);
    },
    [closeTabs]
  );
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dropTarget, setDropTarget] = useState<{
    index: number;
    position: 'left' | 'right';
  } | null>(null);
  const lastValidDropTarget = useRef<{
    index: number;
    position: 'left' | 'right';
  } | null>(null);
  const hasDropped = useRef(false);
  const tabRefs = useRef<(HTMLDivElement | null)[]>([]);

  const handleTabClick = useCallback(
    (key: TabKey) => {
      setActiveKey(key);
    },
    [setActiveKey]
  );

  const handleDragStart = useCallback(
    (e: React.DragEvent, index: number, tabKey: TabKey) => {
      setDraggedIndex(index);
      setActiveKey(tabKey);
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', index.toString());
      hasDropped.current = false;
    },
    [setActiveKey]
  );

  const handleDragOver = useCallback(
    (e: React.DragEvent, index: number) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';

      if (draggedIndex === null || draggedIndex === index) return;

      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const position: 'left' | 'right' =
        e.clientX - rect.left < rect.width / 2 ? 'left' : 'right';

      const newTarget = { index, position };
      setDropTarget(newTarget);
      lastValidDropTarget.current = newTarget;
    },
    [draggedIndex]
  );

  const performReorder = useCallback(() => {
    if (draggedIndex === null || !lastValidDropTarget.current) return;

    const { index: dropIdx, position } = lastValidDropTarget.current;
    let targetIdx = position === 'right' ? dropIdx + 1 : dropIdx;
    if (draggedIndex < targetIdx) targetIdx -= 1;

    if (draggedIndex !== targetIdx) {
      reorderTabs(draggedIndex, targetIdx);
    }

    setDraggedIndex(null);
    setDropTarget(null);
    lastValidDropTarget.current = null;
    hasDropped.current = false;
  }, [draggedIndex, reorderTabs]);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      hasDropped.current = true;
      performReorder();
    },
    [performReorder]
  );

  const handleDragEnd = useCallback(() => {
    if (!hasDropped.current) {
      performReorder();
    } else {
      setDraggedIndex(null);
      setDropTarget(null);
      lastValidDropTarget.current = null;
      hasDropped.current = false;
    }
  }, [performReorder]);

  const handleGlobalDragOver = useCallback(
    (e: React.DragEvent) => {
      if (draggedIndex === null) return;

      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';

      const container = tabsContainerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const mouseX = e.clientX;

      if (mouseX < rect.left) {
        const newTarget = { index: 0, position: 'left' as const };
        setDropTarget(newTarget);
        lastValidDropTarget.current = newTarget;
      } else if (mouseX > rect.right) {
        const newTarget = {
          index: tabOrder.length - 1,
          position: 'right' as const,
        };
        setDropTarget(newTarget);
        lastValidDropTarget.current = newTarget;
      }
    },
    [draggedIndex, tabOrder.length]
  );

  const tabContents = useMemo(() => {
    tabRefs.current = [];
    return tabOrder.map((tabKey, index) => {
      const item = tabData[tabKey];
      if (!item) return null;

      const isDragging = draggedIndex === index;
      const showLeftIndicator =
        dropTarget?.index === index && dropTarget.position === 'left';
      const showRightIndicator =
        dropTarget?.index === index && dropTarget.position === 'right';

      return (
        <div
          key={tabKey}
          ref={(el) => {
            tabRefs.current[index] = el;
          }}
          draggable
          onDragStart={(e) => handleDragStart(e, index, tabKey)}
          onDragOver={(e) => handleDragOver(e, index)}
          onDrop={handleDrop}
          onDragEnd={handleDragEnd}
          style={{
            opacity: isDragging ? 0.5 : 1,
            cursor: 'move',
            position: 'relative',
          }}
        >
          {showLeftIndicator && (
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: '3px',
                height: '100%',
                backgroundColor: 'var(--main-line-color)',
                zIndex: 1000,
                pointerEvents: 'none',
              }}
            />
          )}
          {showRightIndicator && (
            <div
              style={{
                position: 'absolute',
                right: 0,
                top: 0,
                width: '3px',
                height: '100%',
                backgroundColor: 'var(--main-line-color)',
                zIndex: 1000,
                pointerEvents: 'none',
              }}
            />
          )}
          <Tab
            role="tab"
            aria-selected={tabKey === activeKey}
            $active={tabKey === activeKey}
            onClick={() => handleTabClick(tabKey)}
            onContextMenu={(e) => {
              e.preventDefault();
              setMenu({ tab: tabKey, x: e.clientX, y: e.clientY });
            }}
            // 가운데 단추로 닫기 (누를 때 생기는 자동 스크롤은 막음, 처리 중에는 닫기 단추처럼 닫지 않음)
            onMouseDown={(e) => e.button === 1 && e.preventDefault()}
            onAuxClick={(e) => {
              if (e.button !== 1 || isProcessing) return;
              e.preventDefault();
              close([tabKey]);
            }}
            onKeyDown={(e) => {
              // 안의 닫기 단추에서 누른 것은 빼고
              if (e.target !== e.currentTarget) return;
              if (e.key !== 'Enter' && e.key !== ' ') return;
              e.preventDefault();
              handleTabClick(tabKey);
            }}
            tabIndex={0}
          >
            <TabLabel title={shownName(item.window.label)}>
              {shownName(item.window.label)}
            </TabLabel>
            <CloseBtn
              $active={tabKey === activeKey}
              $disabled={isProcessing}
              aria-label={t('common.close')}
              onClick={(e) => {
                if (isProcessing) return;
                e.stopPropagation();
                close([tabKey]);
              }}
            >
              <XIcon height={15} width={15} />
            </CloseBtn>
          </Tab>
        </div>
      );
    });
  }, [
    tabOrder,
    tabData,
    draggedIndex,
    dropTarget,
    activeKey,
    handleDragStart,
    handleDragOver,
    handleDrop,
    handleDragEnd,
    handleTabClick,
    close,
    isProcessing,
    t,
  ]);

  // 보고 있는 탭이 탭 줄 안에 보이게
  useLayoutEffect(() => {
    const idx = tabOrder.indexOf(activeKey);
    const tabEl = tabRefs.current[idx];
    if (idx !== -1 && tabEl) {
      if (closedHere.current && document.activeElement === document.body)
        tabEl.querySelector<HTMLElement>('[role=tab]')?.focus();
      tabEl.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
    closedHere.current = false;
  }, [activeKey, tabOrder]);

  return (
    <TabWindowContainer
      data-view={view}
      onDragOver={handleGlobalDragOver}
      onDrop={handleDrop}
    >
      {/* 위 칸: 디스크. 고른 폴더의 파일 목록 (보이지 않을 때도 정렬·조건이 남게 스스로 가림) */}
      <DiskFileList />
      {/* 이미지 전체에서 찾기, YARA (열면 파일 목록 자리에) */}
      <DiskSearch />
      {/* 접었어도 무엇이 있는지와 펼치는 단추는 남김 */}
      {disk && view === 'hex' && (
        <ListHeader>
          <DiskNav imageKey={disk.imageKey} view={disk.panel} />
          <Spacer />
          <FoldButton pane="disk" />
        </ListHeader>
      )}
      {/* 아래 칸: 연 파일들의 탭과, 고른 파일 (헥스와 분석) */}
      <TabRow $empty={isEmpty}>
        <TabsContainer
          ref={tabsContainerRef}
          role="tablist"
          aria-label={t('common.openFiles')}
        >
          {tabContents}
        </TabsContainer>
        {tabOrder.length > 1 && (
          <MoreBtn
            aria-label={t('tabMenu.title')}
            title={t('tabMenu.title')}
            aria-haspopup="menu"
            data-menu-toggle
            aria-expanded={!!menu}
            // 열린 메뉴의 초점을 뺏지 않게 (다시 누르면 닫힘)
            onMouseDown={(e) => menu && e.preventDefault()}
            onClick={(e) => {
              const { left, bottom } = e.currentTarget.getBoundingClientRect();
              setMenu(menu ? null : { tab: activeKey, x: left, y: bottom });
            }}
          >
            <svg width={13} height={13} viewBox="0 0 16 16" aria-hidden>
              <path
                d="M3 8h.01M8 8h.01M13 8h.01"
                stroke="currentColor"
                strokeWidth={2.4}
                strokeLinecap="round"
              />
            </svg>
          </MoreBtn>
        )}
      </TabRow>
      {menu && tabData[menu.tab] && (
        <TabMenu place={menu} close={close} onClose={closeMenu} />
      )}
      {view !== 'list' && <DiskBreadcrumb />}
      <FileBar />
      <FileAnalysis />
      <TabContentContainer
        // 가려도 헥스 뷰어는 그대로 두어, 위치를 누르면 바로 그 자리로
        style={
          view === 'list' || (part !== 'hex' && !together)
            ? { display: 'none' }
            : undefined
        }
      >
        {activeData ? (
          activeData.window.contents
        ) : (
          <EmptyNote>
            {t('diskExplorer.pickFile')}
            <InlineButton
              onClick={() => menuBtnZoneRef.current?.openBtnClick()}
            >
              {t('menu.open')}
            </InlineButton>
          </EmptyNote>
        )}
      </TabContentContainer>
    </TabWindowContainer>
  );
};

export default React.memo(TabWindow);
