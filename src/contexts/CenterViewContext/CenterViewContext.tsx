'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useDisk } from '@/contexts/DiskContext/DiskContext';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import { useDiskPanels } from '@/hooks/useDiskPanels';
import {
  useFileAnalysis,
  type FileAnalysisKind,
} from '@/hooks/useFileAnalysis';
import { BREAKPOINTS } from '@/layouts/MainLayout/MainLayout.styles';
import eventBus from '@/types/eventBus';

/** 가운데를 나누는 방법: 위 칸(목록이나 분석)만, 위아래로 나란히, 헥스만 */
export const CENTER_VIEWS = ['list', 'split', 'hex'] as const;
export type CenterView = (typeof CENTER_VIEWS)[number];

/**
 * 탭마다 처음 모양
 * image: 디스크 이미지 자체 → 목록만 넓게
 * inside: 이미지에서 연 파일 → 목록을 보며 넘겨 보게 나란히
 * file: 직접 연 파일 (가운데에서 볼 분석이 있을 때) → 분석과 헥스를 나란히
 */
const DEFAULTS = { image: 'list', inside: 'split', file: 'split' } as const;
type Kind = keyof typeof DEFAULTS;

interface CenterViewValue {
  view: CenterView;
  setView: (view: CenterView) => void;
  /** 이 탭에서 고를 수 있는지 (위 칸에 보일 것이 있음) */
  switchable: boolean;
  /** 위 칸에 보이는 것 (헥스만 보고 있으면 null): 늘 하나만 (files: 고른 폴더의 목록, search: 이미지 전체를 보는 창) */
  upper: 'files' | 'search' | 'analysis' | null;
  /** 지금 파일의 분석 */
  analysis: FileAnalysisKind | null;
  /** 화면이 좁아 분석을 아래 정보 칸에 보임 */
  narrow: boolean;
  /** 디스크 목록 대신 지금 파일의 분석을 위 칸에 */
  showAnalysis: () => void;
}

const CenterViewContext = createContext<CenterViewValue | undefined>(undefined);

/**
 * 가운데 화면을 어떻게 나누고 무엇을 보일지 (고른 모양은 탭의 종류마다 기억)
 * 언어를 바꿔 페이지가 다시 그려져도 보던 그대로이게 탭·탐색기와 같은 곳에 둠
 */
export const CenterViewProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { activeData, activeKey } = useTab();
  const { images, selected, searching, imageFor, openFiles } = useDisk();
  const { files, search } = useDiskPanels();
  const analysis = useFileAnalysis();
  const [picked, setPicked] = useState<Partial<Record<Kind, CenterView>>>({});
  // 이미지에서 연 파일에서 '이 파일'을 고른 탭
  const [own, setOwn] = useState<string | null>(null);
  // 휴대폰처럼 좁으면 위 칸이 낮아, 분석은 전처럼 아래 정보 칸에
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const query = window.matchMedia(`(max-width: ${BREAKPOINTS.mobile})`);
    const update = () => setNarrow(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  const related = imageFor(activeData);
  const image =
    related ?? images.find((i) => i.key === (searching ?? selected)?.imageKey);
  const disk = files || search;
  // (꺼낸 이미지를 탐색기에서 뺐으면 직접 연 파일과 같음)
  const kind: Kind =
    activeData?.diskSource && related
      ? 'inside'
      : related || disk
        ? 'image'
        : 'file';
  const available =
    analysis && (kind === 'file' ? !narrow : own === activeKey)
      ? 'analysis'
      : search
        ? 'search'
        : files
          ? 'files'
          : null;
  // 연 탭이 없으면 헥스 자리에 보일 것이 없음
  const view: CenterView = !available
    ? 'hex'
    : activeData
      ? (picked[kind] ?? DEFAULTS[kind])
      : 'list';

  // 폴더를 고르거나 찾기를 열었는데 헥스나 분석을 보고 있었으면 목록이 보이게
  const opened = useRef({ selected, searching });
  useEffect(() => {
    const before = opened.current;
    opened.current = { selected, searching };
    if (
      // (저절로 고른 폴더는 그 이미지를 보고 있을 때만)
      (selected &&
        selected !== before.selected &&
        (!selected.auto || related?.key === selected.imageKey)) ||
      (searching && searching !== before.searching)
    ) {
      setOwn(null);
      setPicked((p) => (p[kind] === 'hex' ? { ...p, [kind]: undefined } : p));
    }
  }, [selected, searching, kind, related]);

  // 위치를 눌러 헥스 뷰어로 갈 때 위 칸만 보고 있었으면 나란히
  const latest = useRef({ view, kind });
  latest.current = { view, kind };
  useEffect(() => {
    const show = () => {
      const now = latest.current;
      if (now.view === 'list')
        setPicked((p) => ({ ...p, [now.kind]: 'split' }));
    };
    eventBus.on('showHex', show);
    return () => eventBus.off('showHex', show);
  }, []);

  const value = useMemo<CenterViewValue>(
    () => ({
      view,
      setView: (next) => {
        setPicked((p) => ({ ...p, [kind]: next }));
        if (next !== 'hex' && !available && image) openFiles(image.key);
      },
      switchable:
        !!activeData &&
        (!!available || !!related?.info?.partitions.some((p) => p.fs)),
      upper: view === 'hex' ? null : available,
      analysis,
      narrow,
      showAnalysis: () => {
        setOwn(activeKey);
        setPicked((p) => (p[kind] === 'hex' ? { ...p, [kind]: undefined } : p));
      },
    }),
    [
      view,
      kind,
      available,
      image,
      related,
      analysis,
      narrow,
      activeData,
      activeKey,
      openFiles,
    ]
  );
  return (
    <CenterViewContext.Provider value={value}>
      {children}
    </CenterViewContext.Provider>
  );
};

export const useCenterView = () => {
  const context = useContext(CenterViewContext);
  if (!context)
    throw new Error('useCenterView must be used within CenterViewProvider');
  return context;
};
