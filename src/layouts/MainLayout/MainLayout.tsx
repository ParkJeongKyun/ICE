'use client';

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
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
  BREAKPOINTS,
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
/** 옆 칸을 이보다 좁게 끌면 접음 (이름이 보이지 않는 폭으로 남지 않게) */
const FOLD_SIDER_AT = 180;
/**
 * 헥스 뷰어의 한 줄(16바이트)이 가로 스크롤 없이 보이는 가운데 폭 (양쪽 경계선 포함)
 * 오프셋 10자리까지 (16진수로 1TB 미만의 이미지): 8자리의 720에 한 자리마다 9
 */
const HEX_ROOM = 742;
/** 옆 칸을 끌어 넓힐 때 가운데에 남기는 가장 좁은 폭 */
const CENTRE_MIN = 240;
/** 헥스 한 줄을 보이려고 옆 칸을 줄일 때의 가장 좁은 폭 (1280 화면에서 269) */
const TIGHT_SIDER = 260;
/** 화면에서 차지하는 폭 (접힌 칸은 0) */
const shown = (side: number) => (side < FOLD_SIDER_AT ? 0 : side);
/** 휴대폰 배치인지 (옆 칸이 아래로 내려가 폭을 쓰지 않음) */
const isPhone = () => window.innerWidth <= parseInt(BREAKPOINTS.mobile);
/** 옆 칸의 처음 폭: 화면의 4분의 1, 너무 좁거나 넓지 않게, 될 수 있으면 헥스 한 줄이 다 보이게 */
const siderWidth = (screen: number) => {
  const quarter = Math.min(MIN_SIDER_WIDTH * 5, Math.max(300, screen / 4));
  return Math.round(
    Math.min(quarter, Math.max(TIGHT_SIDER, (screen - HEX_ROOM) / 2))
  );
};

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
  const hasBookmarks = bookmarks.length > 0;
  return (
    <IceRightSider
      {...props}
      $isEmpty={$isEmpty && !hasBookmarks}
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

  // 가운데가 CENTRE_MIN보다 좁아지게는 끌 수 없음 (양쪽을 끝까지 넓혀도 가운데가 사라지지 않게)
  // 끌고 있는 쪽을, 끄는 중이 아니면 넓은 쪽을 줄임. 접힌 칸을 끌어 펼 자리가 없으면 다른 칸을 줄여 자리를 냄
  const keepCentre = useCallback(
    (left: number, right: number, dragging?: 'left' | 'right') => {
      if (isPhone()) return;
      const room = window.innerWidth - CENTRE_MIN;
      if (shown(left) + shown(right) <= room) return;
      const mine = dragging ?? (right >= left ? 'right' : 'left');
      const [other, setMine, setOther] =
        mine === 'right'
          ? ([left, setRightSide, setLeftSide] as const)
          : ([right, setLeftSide, setRightSide] as const);
      const most = room - shown(other);
      if (most >= FOLD_SIDER_AT) setMine(most);
      // 펼 자리가 없으면 다른 칸이 펴지는 폭만큼만 내줌 (얼마나 빨리 끌었는지와 상관없이 같게)
      else setOther(room - FOLD_SIDER_AT);
    },
    [setLeftSide, setRightSide]
  );
  useLayoutEffect(() => {
    keepCentre(
      leftSidePosition,
      rightSidePosition,
      isRightSideDragging ? 'right' : isLeftSideDragging ? 'left' : undefined
    );
  }, [
    keepCentre,
    leftSidePosition,
    rightSidePosition,
    isLeftSideDragging,
    isRightSideDragging,
  ]);

  // 끄는 중에 브라우저가 누름을 가져가면(pointercancel) 끌기를 끝냄
  // (끄는 중인 채로 남아 그다음 손짓이 옆 칸을 움직이지 않게)
  useEffect(() => {
    if (!isLeftSideDragging && !isRightSideDragging) return;
    const end = () => document.dispatchEvent(new PointerEvent('pointerup'));
    window.addEventListener('pointercancel', end);
    return () => window.removeEventListener('pointercancel', end);
  }, [isLeftSideDragging, isRightSideDragging]);

  // 처음 폭은 화면에 맞춰: 가운데(목록, 헥스 뷰어)가 가장 넓게
  useEffect(() => {
    const width = siderWidth(window.innerWidth);
    setLeftSide(width);
    setRightSide(width);
    // 처음 한 번만 (그 뒤로는 사용자가 끈 폭 그대로)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 창의 폭을 줄일 때: 가운데가 헥스 한 줄 폭(그보다 좁게 쓰고 있었으면 그 폭) 아래로 줄지 않게
  // 옆 칸을 모자란 만큼만 줄임 (그 화면의 처음 폭 아래로는 줄이지 않고, 접은 칸은 그대로)
  // 높이만 바뀌거나 창을 넓힐 때는 끌어 둔 폭 그대로
  const sides = useRef({ left: 0, right: 0 });
  sides.current = { left: leftSidePosition, right: rightSidePosition };
  useEffect(() => {
    // 마지막으로 PC 배치였을 때의 창 폭 (휴대폰 배치에서는 옆 칸의 폭을 쓰지 않음)
    let before = window.innerWidth;
    const fit = () => {
      const width = window.innerWidth;
      if (isPhone()) return;
      const from = before;
      before = width;
      const { left, right } = sides.current;
      // 넓히기만 했으면 그대로 (휴대폰 배치에 있던 동안 달라진 폭만 가운데가 남게 맞춤)
      if (width >= from) return keepCentre(left, right);
      const used = shown(left) + shown(right);
      const lack = Math.min(HEX_ROOM, from - used) - (width - used);
      const most = siderWidth(width);
      const spare = [left, right].map((side) =>
        Math.max(0, shown(side) - most)
      );
      const give = Math.min(lack, spare[0] + spare[1]);
      if (give <= 0) return;
      // 넓혀 둔 만큼에 비례해 나눠 줄임 (둘의 합이 꼭 모자란 만큼이 되게)
      const fromLeft = Math.round((give * spare[0]) / (spare[0] + spare[1]));
      if (fromLeft) setLeftSide(left - fromLeft);
      if (give - fromLeft) setRightSide(right - (give - fromLeft));
    };
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 입력 칸 밖에서 누른 Ctrl·⌘+A가 화면의 글자를 모두 고르지 않게: 창(정보, 설정 등) 안이면 그 창의 글만
  // (헥스 뷰어와 텍스트 보기는 스스로 파일 전체를 고름)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey) return;
      if (e.key.toLowerCase() !== 'a') return;
      const target = e.target as Element | null;
      // 글을 적는 칸은 그 칸의 글을 고름 (체크 상자 같은 입력은 아님)
      const typing =
        target instanceof HTMLInputElement
          ? !['checkbox', 'radio', 'button', 'file', 'range'].includes(
              target.type
            )
          : !!target?.closest('textarea, [contenteditable="true"]');
      if (typing) return;
      e.preventDefault();
      const dialog = target?.closest('[role="dialog"], dialog');
      if (dialog) window.getSelection()?.selectAllChildren(dialog);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // 헥스 뷰어의 Ctrl+F: 접었거나 휴대폰에서 다른 탭을 보고 있어도 도구가 보이게
  useEffect(() => {
    const show = () => {
      setMobileTab('tools');
      setMobileFolded(false);
      if (rightSidePosition < FOLD_SIDER_AT)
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
            $isCollapsed={leftSidePosition < FOLD_SIDER_AT}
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
            $isCollapsed={rightSidePosition < FOLD_SIDER_AT}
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
          <IceMobileTabBar>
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
