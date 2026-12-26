'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  IceContent,
  IceFooter,
  IceHeader,
  IceHeaderProgressBar,
  IceLayout,
  IceLeftSider,
  IceMainLayout,
  VisuallyHiddenH1,
  IceRightSider,
  ProcessInfo,
  SelectInfo,
  Separator,
  IceFooterRight,
  IceHeaderLeftSider,
  IceMobileTabBar,
  IceMobileTabButton,
  IceMobileFoldButton,
  IceMobilePanelGrip,
} from './MainLayout.styles';
import MenuBtnZone from '@/components/MenuBtnZone/MenuBtnZone';
import TabWindow from '@/components/TabWindow/TabWindow';

import { useResizable } from 'react-resizable-layout';
import { useDisk } from '@/contexts/DiskContext/DiskContext';
import { useProcess } from '@/contexts/ProcessContext/ProcessContext';
import { useBookmarks } from '@/contexts/BookmarkContext/BookmarkContext';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import Home from '@/components/Home/Home';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import {
  encodingOptions,
  EncodingType,
} from '@/components/HexViewer/hexViewerConstants';
import Logo from '@/components/common/Icons/Logo/Logo';
import MessageModal from '@/components/MessageModal/MessageModal';
import MessageHistory from '@/components/MessageHistory/MessageHistory';
import Spinner from '@/components/common/Spinner/Spinner';
import Select from '@/components/common/Select/Select';
import OffsetNavigator from '@/components/OffsetNavigator/OffsetNavigator';
import SelectionDisplay from '@/components/SelectionDisplay/SelectionDisplay';
import InfoPanel from './SidePanels/InfoPanel';
import ToolsPanel from './SidePanels/ToolsPanel';
import { useProgress } from '@/hooks/useProgress';
import eventBus from '@/types/eventBus';
import CaseResume from '@/components/CaseResume/CaseResume';
import CaseMemo from '@/components/CaseMemo/CaseMemo';
import PrivacyBtn from '@/components/common/Btn/PrivacyBtn';
import WebMcpTools from '@/components/WebMcpTools/WebMcpTools';
import { useMobilePanelShare } from '@/hooks/useMobilePanelShare';

const MIN_SIDER_WIDTH = 100;
/** 옆 칸의 처음 폭: 화면의 4분의 1, 너무 좁거나 넓지 않게 */
const siderWidth = (screen: number) =>
  Math.round(Math.min(MIN_SIDER_WIDTH * 5, Math.max(300, screen / 4)));

/** 머리 아래의 진행 막대 (진행률이 바뀔 때마다 화면 전체를 다시 그리지 않게 따로) */
const HeaderProgress: React.FC = () => {
  const t = useTranslations();
  const { isProcessing } = useProcess();
  const progress = useProgress();
  if (!isProcessing) return null;
  return (
    <IceHeaderProgressBar
      role="progressbar"
      aria-label={t('home.processing')}
      aria-valuenow={progress}
      $progress={progress}
      $isProcessing
    >
      <div />
    </IceHeaderProgressBar>
  );
};

/** 오른쪽 칸: 연 파일이 없어도 모아 둔 북마크가 있으면 보임 (메모를 적을 때마다 화면 전체를 다시 그리지 않게 따로) */
const ToolsSider: React.FC<React.ComponentProps<typeof IceRightSider>> = ({
  $isEmpty,
  ...props
}) => {
  const { bookmarks } = useBookmarks();
  const shown = bookmarks.length > 0;
  return (
    <IceRightSider
      {...props}
      $isEmpty={$isEmpty && !shown}
      // 연 파일이 없으면 끄는 줄이 없으므로 구분선을 따로
      style={{
        ...props.style,
        ...($isEmpty && { borderLeft: '1px solid var(--main-line-color)' }),
      }}
    />
  );
};

/** idle: 탭도 없고 탐색기도 비었음 (첫 화면) */
const Layout: React.FC<{ idle: boolean }> = React.memo(({ idle }) => {
  const t = useTranslations();
  const { isEmpty } = useTab();
  const { config, updateConfig } = useConfig();
  const { isProcessing } = useProcess();
  const [mobileTab, setMobileTab] = useState<'info' | 'tools'>('info');
  // 휴대폰: 아래 패널을 접어 목록이나 헥스를 화면 가득
  const [mobileFolded, setMobileFolded] = useState(false);
  const openMobileTab = (tab: 'info' | 'tools') => {
    setMobileTab(tab);
    setMobileFolded(false);
  };
  // 휴대폰: 아래 패널 높이 (가운데 영역에서의 비율, 손잡이로 바꿈)
  const layoutRef = useRef<HTMLElement>(null);
  const mobilePanel = useMobilePanelShare();

  const {
    isDragging: isLeftSideDragging,
    position: leftSidePosition,
    setPosition: setLeftSide,
    separatorProps: leftSideSepProps,
  } = useResizable({
    axis: 'x',
    initial: MIN_SIDER_WIDTH * 5,
    max: MIN_SIDER_WIDTH * 8,
  });

  const {
    isDragging: isRightSideDragging,
    position: rightSidePosition,
    setPosition: setRightSide,
    separatorProps: rightSideSepProps,
  } = useResizable({
    axis: 'x',
    initial: MIN_SIDER_WIDTH * 5,
    reverse: true,
    max: MIN_SIDER_WIDTH * 8,
  });

  // 처음 폭은 화면에 맞춰: 가운데(목록, 헥스 뷰어)가 가장 넓게
  useEffect(() => {
    const width = siderWidth(window.innerWidth);
    setLeftSide(width);
    setRightSide(width);
    // 처음 한 번만 (그 뒤로는 사용자가 끈 폭 그대로)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 헥스 뷰어의 Ctrl+F: 접었거나 휴대폰에서 다른 탭을 보고 있어도 도구가 보이게
  useEffect(() => {
    const show = () => {
      setMobileTab('tools');
      setMobileFolded(false);
      if (rightSidePosition < MIN_SIDER_WIDTH)
        setRightSide(siderWidth(window.innerWidth));
    };
    eventBus.on('showSearch', show);
    return () => eventBus.off('showSearch', show);
  }, [rightSidePosition, setRightSide]);

  return (
    <IceMainLayout $isResizing={isLeftSideDragging || isRightSideDragging}>
      <VisuallyHiddenH1>{t('home.h1Title')}</VisuallyHiddenH1>
      {/* 브라우저 AI 에이전트용 분석 도구 (WebMCP 지원 브라우저에서만) */}
      <WebMcpTools />
      <IceHeader $isProcessing={isProcessing}>
        <IceHeaderLeftSider>
          <Logo showText />
          <MenuBtnZone />
        </IceHeaderLeftSider>
        {!idle && <OffsetNavigator />}
        <HeaderProgress />
      </IceHeader>

      <CaseResume />
      <IceLayout
        as="main"
        ref={layoutRef}
        style={
          {
            '--mobile-panel-height': `${mobilePanel.share * 100}%`,
          } as React.CSSProperties
        }
      >
        <>
          <IceLeftSider
            style={{ width: `${leftSidePosition}px` }}
            $isCollapsed={leftSidePosition < MIN_SIDER_WIDTH}
            $isEmpty={idle}
            $mobileActive={!mobileFolded && mobileTab === 'info'}
          >
            <InfoPanel idle={idle} />
          </IceLeftSider>
          <Separator
            {...leftSideSepProps}
            $isResizing={isLeftSideDragging}
            style={{ display: idle ? 'none' : 'block' }}
          />
        </>

        <IceContent>{idle ? <Home /> : <TabWindow />}</IceContent>

        <>
          <Separator
            {...rightSideSepProps}
            $reverse={true}
            $isResizing={isRightSideDragging}
            style={{ display: idle ? 'none' : 'block' }}
          />
          <ToolsSider
            style={{ width: `${rightSidePosition}px` }}
            $isCollapsed={rightSidePosition < MIN_SIDER_WIDTH}
            $isEmpty={idle}
            $mobileActive={idle || (!mobileFolded && mobileTab === 'tools')}
          >
            <ToolsPanel notesOnly={idle} />
          </ToolsSider>
        </>

        {!idle && !mobileFolded && (
          <IceMobilePanelGrip
            role="separator"
            aria-orientation="horizontal"
            aria-label={t('mobile.resizePanel')}
            aria-valuemin={20}
            aria-valuemax={85}
            aria-valuenow={Math.round(mobilePanel.share * 100)}
            tabIndex={0}
            onPointerDown={(e) => mobilePanel.startResize(e, layoutRef.current)}
            onKeyDown={mobilePanel.onKeyDown}
          />
        )}

        {!idle && (
          <IceMobileTabBar $folded={mobileFolded}>
            <IceMobileTabButton
              $active={!mobileFolded && mobileTab === 'info'}
              onClick={() => openMobileTab('info')}
            >
              {t('mobile.tabs.info')}
            </IceMobileTabButton>
            <IceMobileTabButton
              $active={!mobileFolded && mobileTab === 'tools'}
              onClick={() => openMobileTab('tools')}
            >
              {t('mobile.tabs.tools')}
            </IceMobileTabButton>
            <IceMobileFoldButton
              type="button"
              aria-label={t(mobileFolded ? 'mobile.unfold' : 'mobile.fold')}
              aria-expanded={!mobileFolded}
              onClick={() => setMobileFolded(!mobileFolded)}
            >
              <svg
                width={14}
                height={14}
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.6}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path
                  d={
                    mobileFolded
                      ? 'M3.5 10.5 8 6l4.5 4.5'
                      : 'M3.5 5.5 8 10l4.5-4.5'
                  }
                />
              </svg>
            </IceMobileFoldButton>
          </IceMobileTabBar>
        )}
      </IceLayout>

      <IceFooter>
        <SelectInfo>
          <SelectionDisplay />
        </SelectInfo>
        <IceFooterRight>
          {isProcessing && (
            <>
              <ProcessInfo>
                <Spinner size={16} />
              </ProcessInfo>
            </>
          )}
          {!isEmpty && (
            <Select
              variant="bar"
              label={t('footer.encoding')}
              value={config.ui.encoding}
              options={encodingOptions}
              onChange={(encoding) =>
                updateConfig({ ui: { ...config.ui, encoding } })
              }
              tooltip={t('footer.encoding')}
            />
          )}
          <CaseMemo />
          <PrivacyBtn />
          <MessageHistory />
        </IceFooterRight>
      </IceFooter>
      <MessageModal />
    </IceMainLayout>
  );
});
Layout.displayName = 'Layout';

/** 탐색기 상태가 바뀔 때마다 화면 전체를 다시 그리지 않게, 첫 화면인지만 넘김 */
const MainLayout: React.FC = () => {
  const { isEmpty } = useTab();
  const { images, files } = useDisk();
  return <Layout idle={isEmpty && images.length + files.length === 0} />;
};

export default MainLayout;
