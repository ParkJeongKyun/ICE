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
import { useResizableHeight } from '@/hooks/useResizableHeight';
import { useDiskPanels } from '@/hooks/useDiskPanels';
import { BREAKPOINTS } from '@/layouts/MainLayout/MainLayout.styles';
import eventBus from '@/types/eventBus';
import type { PanelView } from '@/utils/diskViews';
import { partsOf, type PartId } from '@/utils/fileParts';
import { isViewable } from '@/utils/pictures';

/** 두 칸 가운데 무엇을 펼쳤는지: 디스크만, 둘 다, 파일만 */
export type CenterView = 'list' | 'split' | 'hex';

/**
 * 처음 모양: 넓으면 어느 탭이든 둘 다 (탭을 바꿔도 칸과 탭 줄이 움직이지 않게 접힘도 함께 씀)
 * 좁으면 둘 다 보일 자리가 없어 탭마다 하나만
 * image: 디스크 이미지 자체 → 디스크 칸
 * inside: 이미지에서 연 파일 → 그 파일
 * file: 직접 연 파일 (디스크 칸이 없음)
 */
const NARROW = { image: 'list', inside: 'hex', file: 'hex' } as const;
type Kind = keyof typeof NARROW;

interface CenterViewValue {
  view: CenterView;
  setView: (view: CenterView) => void;
  /** 위 칸(디스크)이 있는지 (접혀 있어도), 어느 이미지의 것인지 */
  disk: { imageKey: string; panel: PanelView | 'files' } | null;
  /** 위 칸에 펼쳐 보이는 것 (files: 고른 폴더의 목록, search: 이미지 전체를 보는 창) */
  upper: 'files' | 'search' | null;
  /** 지금 파일에서 볼 수 있는 것들: 글과 분석의 부분들 (좁은 화면이면 분석은 아래 정보 칸에) */
  parts: PartId[];
  /** 아래 칸(파일)에서 보는 것 */
  part: PartId | 'hex';
  setPart: (part: PartId | 'hex') => void;
  /** 갤러리에서 열었으면 그림부터 (이어서 여는 사진도) */
  previewPictures: () => void;
  /** 분석 아래에 헥스도 함께 */
  together: boolean;
  setTogether: (on: boolean) => void;
  /** 화면이 좁아 분석을 아래 정보 칸에 보임 */
  narrow: boolean;
  /** 위 칸의 높이 (무엇을 보이든 같음) */
  diskHeight: number;
  /** 위 칸의 손잡이를 누를 때 */
  resizeDisk: (e: React.PointerEvent, pane: HTMLElement | null) => void;
}

const CenterViewContext = createContext<CenterViewValue | undefined>(undefined);

/**
 * 가운데 화면: 위 칸은 디스크(목록, 찾기…), 아래 칸은 고른 파일(헥스와 분석)
 * 언어를 바꿔 페이지가 다시 그려져도 보던 그대로이게 탭·탐색기와 같은 곳에 둠
 */
export const CenterViewProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { activeData, activeKey } = useTab();
  const { images, selected, searching, imageFor, openFiles } = useDisk();
  const [picked, setPicked] = useState<
    Partial<Record<Kind | 'wide', CenterView>>
  >({});
  // 보던 부분은 파일 종류마다 기억 (사진을 넘기며 태그만 볼 때)
  const [seen, setSeen] = useState<Partial<Record<string, PartId | 'hex'>>>({});
  // 위치를 눌러 헥스로 간 탭: 그 탭만 헥스로 (다음 파일은 기억한 부분으로)
  const [jumped, setJumped] = useState<string | null>(null);
  const [both, setBoth] = useState<Partial<Record<Kind, boolean>>>({});
  // 휴대폰처럼 좁으면 분석은 아래 정보 칸에
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const query = window.matchMedia(`(max-width: ${BREAKPOINTS.mobile})`);
    const update = () => setNarrow(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  const { files, search } = useDiskPanels(narrow);
  const { height: diskHeight, startResize: resizeDisk } = useResizableHeight(
    'ice_disk_pane_height',
    160,
    300
  );

  const related = imageFor(activeData);
  const image =
    related ?? images.find((i) => i.key === (searching ?? selected)?.imageKey);
  const available = search ? 'search' : files ? 'files' : null;
  // (꺼낸 이미지를 탐색기에서 뺐으면 직접 연 파일과 같음)
  const kind: Kind =
    activeData?.diskSource && related
      ? 'inside'
      : related || available
        ? 'image'
        : 'file';
  // 접고 펼친 것을 기억하는 자리
  const slot = narrow ? kind : 'wide';
  // 연 탭이 없으면 아래 칸에 보일 것이 없음
  const view: CenterView = !available
    ? 'hex'
    : activeData
      ? (picked[slot] ?? (narrow ? NARROW[kind] : 'split'))
      : 'list';
  // 보던 목록이 다른 이미지의 것이어도, 이 탭의 이미지를 펼칠 수 있게 접힌 줄은 둠
  const own = related?.info?.partitions.some((p) => p.fs) ? related.key : null;
  const panelKey = search
    ? searching?.imageKey
    : files
      ? selected?.imageKey
      : own;
  const panel: PanelView | 'files' | undefined = search
    ? searching?.view
    : 'files';
  const disk = useMemo(
    () => (panelKey && panel ? { imageKey: panelKey, panel } : null),
    [panelKey, panel]
  );

  const isText = !!activeData?.textEncoding;
  const picture = isViewable(activeData?.fileInfo.mimeType);
  const type = activeData?.peData
    ? 'pe'
    : isText
      ? 'text'
      : activeData?.exifInfo || activeData?.textChunkData || picture
        ? 'image'
        : 'other';
  // 글로 보기는 어떤 파일이든, 그림은 사진·그림이면, 좁은 화면에서도 여기에서 (분석은 아래 정보 칸에)
  const analysis = useMemo(
    () => (narrow ? [] : partsOf(activeData)),
    [narrow, activeData]
  );
  const parts = useMemo<PartId[]>(
    () =>
      activeData
        ? ['plain', ...(picture ? (['preview'] as const) : []), ...analysis]
        : [],
    [activeData, picture, analysis]
  );
  // 직접 연 파일은 글이면 글, 아니면 분석부터. 이미지에서 연 파일과 좁은 화면은 헥스부터
  const wanted =
    seen[type] ??
    (related || narrow ? 'hex' : isText ? 'plain' : (analysis[0] ?? 'hex'));
  const part =
    wanted === 'hex' || jumped === activeKey
      ? 'hex'
      : parts.includes(wanted)
        ? wanted
        : (analysis[0] ?? 'hex');
  const together = both[kind] ?? (kind === 'file' && !narrow);

  // 폴더를 고르거나 찾기를 열었는데 헥스나 분석을 보고 있었으면 목록이 보이게
  const opened = useRef({ selected, searching, activeKey });
  useEffect(() => {
    const before = opened.current;
    opened.current = { selected, searching, activeKey };
    // 좁은 화면: 다른 파일을 열면 그 파일만 (폴더를 고르거나 직접 펼친 것은 그 파일을 보는 동안만)
    if (narrow && activeKey !== before.activeKey) {
      setPicked((p) => ({ ...p, inside: undefined }));
      return;
    }
    if (
      // (저절로 고른 폴더는 그 이미지를 보고 있을 때만)
      (selected &&
        selected !== before.selected &&
        !selected.follow &&
        (selected.auto
          ? !narrow && related?.key === selected.imageKey
          : true)) ||
      (searching && searching !== before.searching)
    ) {
      setPicked((p) =>
        narrow && kind === 'inside'
          ? { ...p, inside: 'split' }
          : p[slot] === 'hex'
            ? { ...p, [slot]: undefined }
            : p
      );
    }
  }, [selected, searching, kind, slot, related, narrow, activeKey]);

  // 위치를 눌러 헥스 뷰어로 갈 때 가려져 있었으면 보이게
  const latest = useRef({ view, slot, activeKey, together });
  latest.current = { view, slot, activeKey, together };
  useEffect(() => {
    const show = () => {
      const now = latest.current;
      if (now.view === 'list')
        setPicked((p) => ({ ...p, [now.slot]: 'split' }));
      if (!now.together) setJumped(now.activeKey);
    };
    eventBus.on('showHex', show);
    return () => eventBus.off('showHex', show);
  }, []);

  const value = useMemo<CenterViewValue>(
    () => ({
      view,
      setView: (next) => {
        setPicked((p) => ({ ...p, [slot]: next }));
        if (next !== 'hex' && !available && image) openFiles(image.key);
      },
      disk,
      upper: view === 'hex' ? null : available,
      parts,
      part,
      setPart: (next) => {
        setSeen((s) => ({ ...s, [type]: next }));
        setJumped(null);
        // 접어 둔 아래 칸에서 골랐으면 펼침
        if (view === 'list') setPicked((p) => ({ ...p, [slot]: 'split' }));
      },
      previewPictures: () => {
        setSeen((s) => ({ ...s, image: 'preview' }));
        setJumped(null);
      },
      together,
      setTogether: (on) => setBoth((b) => ({ ...b, [kind]: on })),
      narrow,
      diskHeight,
      resizeDisk,
    }),
    [
      view,
      kind,
      slot,
      disk,
      available,
      image,
      openFiles,
      parts,
      part,
      type,
      together,
      narrow,
      diskHeight,
      resizeDisk,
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
