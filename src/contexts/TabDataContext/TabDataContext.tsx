'use client';

import type { DiskSource, TabData, TabKey } from '@/types';
import { ClosedTabs, type ClosedTab } from '@/utils/closedTabs';
import React, {
  createContext,
  useContext,
  useState,
  useMemo,
  useCallback,
  useEffect,
  useRef,
} from 'react';

export interface SelectionState {
  cursor: number | null;
  start: number | null;
  end: number | null;
  isDragging: boolean;
  dragStart: number | null;
  selectedBytes?: Uint8Array;
}

// 좌표별 표시 상태: 현재 표시 중인 이미지 좌표와 주소
export interface AddressCacheState {
  latitude?: string;
  longitude?: string;
  address?: string;
}

// 언어별 + 좌표키별로 관리되는 AddressCache
// 예: addressCache['ko']['37.123,127.456'] = { latitude, longitude, address }
export type AddressCache = Record<string, Record<string, AddressCacheState>>;

// === AddressCache Context (주소 캐시만 별도 관리) ===
interface AddressCacheContextType {
  addressCache: AddressCache;
  updateAddressCache: (
    lang: string,
    lat: string | number,
    lng: string | number,
    state: Partial<AddressCacheState>
  ) => void;
}

const AddressCacheContext = createContext<AddressCacheContextType | undefined>(
  undefined
);

// === Tab Data Context (탭 데이터, 거의 변하지 않음) ===
interface TabContextType {
  tabData: TabData;
  setTabData: React.Dispatch<React.SetStateAction<TabData>>;
  activeKey: TabKey;
  setActiveKey: React.Dispatch<React.SetStateAction<TabKey>>;
  getNewKey: () => TabKey;
  activeData: TabData[TabKey];
  isEmpty: boolean;
  /** 탭을 닫음 (보던 탭이면 앞의 탭으로, 없으면 뒤의 탭으로, 다 닫으면 빈 글) */
  closeTabs: (keys: TabKey[]) => void;
  /** 닫을 때 기억해 둔 것 (분석 결과, 보던 자리) */
  closedTab: (file: File, source?: DiskSource) => ClosedTab | undefined;
  /** 새 탭을 닫기 전에 보던 자리로 (탭을 만들 때 함께) */
  restorePlace: (key: TabKey, kept: ClosedTab) => void;
  /** 이 이미지에서 꺼냈던 파일들의 기억을 지움 */
  forgetClosed: (imageKey: string) => void;
  tabOrder: TabKey[];
  setTabOrder: React.Dispatch<React.SetStateAction<TabKey[]>>;
  reorderTabs: (fromIndex: number, toIndex: number) => void;
}

// === Scroll Context (스크롤, 자주 변함) ===
interface ScrollContextType {
  scrollPositions: Record<TabKey, number>;
  setScrollPositions: React.Dispatch<
    React.SetStateAction<Record<TabKey, number>>
  >;
  /** 헥스 뷰어 한 줄의 바이트 수 (줄 번호를 바이트 위치로 바꿀 때) */
  rowBytes: React.RefObject<number>;
}

// === Selection Context (선택, 자주 변함) ===
interface SelectionContextType {
  selectionStates: Record<TabKey, SelectionState>;
  setSelectionStates: React.Dispatch<
    React.SetStateAction<Record<TabKey, SelectionState>>
  >;
  activeSelectionState: SelectionState;
}

// === CollapseState Context (탭별 Collapse 열림/닫힘 상태) ===
interface CollapseStateContextType {
  collapseStates: Record<TabKey, Record<string, boolean>>;
  setCollapseOpen: (
    tabKey: TabKey,
    collapseId: string,
    isOpen: boolean
  ) => void;
}

const TabContext = createContext<TabContextType | undefined>(undefined);
const ScrollContext = createContext<ScrollContextType | undefined>(undefined);
const SelectionContext = createContext<SelectionContextType | undefined>(
  undefined
);
const CollapseStateContext = createContext<
  CollapseStateContextType | undefined
>(undefined);

export const TabDataProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [tabData, setTabData] = useState<TabData>({});
  const [activeKey, setActiveKey] = useState<TabKey>('');
  const [scrollPositions, setScrollPositions] = useState<
    Record<TabKey, number>
  >({});
  const [selectionStates, setSelectionStates] = useState<
    Record<TabKey, SelectionState>
  >({});
  const [collapseStates, setCollapseStates] = useState<
    Record<TabKey, Record<string, boolean>>
  >({});
  const [tabOrder, setTabOrder] = useState<TabKey[]>([]);
  const [addressCache, setAddressCache] = useState<AddressCache>({});
  const rowBytes = useRef(16);
  const closed = useRef(new ClosedTabs());
  // 닫는 순간의 최신 값 (스크롤할 때마다 closeTabs가 바뀌지 않게)
  const latest = useRef({
    tabData,
    scrollPositions,
    selectionStates,
    collapseStates,
  });
  latest.current = {
    tabData,
    scrollPositions,
    selectionStates,
    collapseStates,
  };

  // 언어+좌표키별로 상태를 관리
  const updateAddressCache = useCallback(
    (
      lang: string,
      lat: string | number,
      lng: string | number,
      state: Partial<AddressCacheState>
    ) => {
      const latNum = typeof lat === 'string' ? parseFloat(lat) : lat;
      const lngNum = typeof lng === 'string' ? parseFloat(lng) : lng;
      const coordKey = `${latNum},${lngNum}`;
      setAddressCache((prev) => ({
        ...prev,
        [lang]: {
          ...prev[lang],
          [coordKey]: { ...prev[lang]?.[coordKey], ...state },
        },
      }));
    },
    []
  );

  const getNewKey = useCallback((): TabKey => {
    return `tab-${crypto.randomUUID()}` as TabKey;
  }, []);

  const activeData = tabData[activeKey];
  const isEmpty = Object.keys(tabData).length === 0;

  const reorderTabs = useCallback((fromIndex: number, toIndex: number) => {
    setTabOrder((prev) => {
      const newOrder = [...prev];
      const [movedTab] = newOrder.splice(fromIndex, 1);
      newOrder.splice(toIndex, 0, movedTab);
      return newOrder;
    });
  }, []);

  const closeTabs = useCallback(
    (keys: TabKey[]) => {
      if (keys.length === 0) return;
      const now = latest.current;
      for (const key of keys)
        if (now.tabData[key])
          closed.current.keep(now.tabData[key], {
            offset: (now.scrollPositions[key] ?? 0) * rowBytes.current,
            selection: now.selectionStates[key],
            collapse: now.collapseStates[key],
          });
      const left = (key: TabKey) => !keys.includes(key);
      if (!left(activeKey)) {
        const at = tabOrder.indexOf(activeKey);
        const next =
          tabOrder.slice(0, at).findLast(left) ?? tabOrder.slice(at).find(left);
        setActiveKey(next ?? '');
      }
      const drop = <T,>(prev: Record<TabKey, T>): Record<TabKey, T> =>
        Object.fromEntries(Object.entries(prev).filter(([key]) => left(key)));
      setTabData(drop);
      setScrollPositions(drop);
      setSelectionStates(drop);
      setCollapseStates(drop);
      setTabOrder((prev) => prev.filter(left));
    },
    [activeKey, tabOrder]
  );

  const closedTab = useCallback(
    (file: File, source?: DiskSource) => closed.current.find(file, source),
    []
  );
  const forgetClosed = useCallback(
    (imageKey: string) => closed.current.forgetImage(imageKey),
    []
  );
  const restorePlace = useCallback((key: TabKey, kept: ClosedTab) => {
    const { offset, selection, collapse } = kept;
    if (offset)
      setScrollPositions((prev) => ({
        ...prev,
        [key]: Math.floor(offset / rowBytes.current),
      }));
    if (selection)
      setSelectionStates((prev) => ({
        ...prev,
        [key]: { ...selection, isDragging: false },
      }));
    if (collapse) setCollapseStates((prev) => ({ ...prev, [key]: collapse }));
  }, []);

  useEffect(() => {
    const currentKeys = Object.keys(tabData);

    const isSame =
      tabOrder.length === currentKeys.length &&
      tabOrder.every((key) => currentKeys.includes(key));

    if (isSame) return;

    setTabOrder((prev) => {
      const validKeys = prev.filter((key) =>
        currentKeys.includes(key as TabKey)
      );
      const newKeys = currentKeys.filter(
        (key) => !prev.includes(key as TabKey)
      ) as TabKey[];
      return [...validKeys, ...newKeys];
    });
  }, [tabData, tabOrder]);

  const activeSelectionState = useMemo(
    () =>
      selectionStates[activeKey] || {
        cursor: null,
        start: null,
        end: null,
        isDragging: false,
        dragStart: null,
        selectedBytes: undefined,
      },
    [selectionStates, activeKey]
  );

  // === Tab Context (거의 변하지 않음) ===
  const tabContextValue = useMemo(
    () => ({
      tabData,
      setTabData,
      activeKey,
      setActiveKey,
      getNewKey,
      activeData,
      isEmpty,
      closeTabs,
      closedTab,
      restorePlace,
      forgetClosed,
      tabOrder,
      setTabOrder,
      reorderTabs,
    }),
    [
      tabData,
      activeKey,
      tabOrder,
      getNewKey,
      closeTabs,
      closedTab,
      restorePlace,
      forgetClosed,
      reorderTabs,
      activeData,
      isEmpty,
    ]
  );

  // === AddressCache Context ===
  const addressCacheContextValue = useMemo(
    () => ({
      addressCache,
      updateAddressCache,
    }),
    [addressCache, updateAddressCache]
  );

  // === Scroll Context (자주 변함) ===
  const scrollContextValue = useMemo(
    () => ({
      scrollPositions,
      setScrollPositions,
      rowBytes,
    }),
    [scrollPositions]
  );

  // === Selection Context (자주 변함) ===
  const selectionContextValue = useMemo(
    () => ({
      selectionStates,
      setSelectionStates,
      activeSelectionState,
    }),
    [selectionStates, activeSelectionState]
  );

  // === CollapseState Context ===
  const setCollapseOpen = useCallback(
    (tabKey: TabKey, collapseId: string, isOpen: boolean) => {
      setCollapseStates((prev) => ({
        ...prev,
        [tabKey]: {
          ...prev[tabKey],
          [collapseId]: isOpen,
        },
      }));
    },
    []
  );

  const collapseStateContextValue = useMemo(
    () => ({
      collapseStates,
      setCollapseOpen,
    }),
    [collapseStates, setCollapseOpen]
  );

  return (
    <TabContext.Provider value={tabContextValue}>
      <AddressCacheContext.Provider value={addressCacheContextValue}>
        <ScrollContext.Provider value={scrollContextValue}>
          <SelectionContext.Provider value={selectionContextValue}>
            <CollapseStateContext.Provider value={collapseStateContextValue}>
              {children}
            </CollapseStateContext.Provider>
          </SelectionContext.Provider>
        </ScrollContext.Provider>
      </AddressCacheContext.Provider>
    </TabContext.Provider>
  );
};

export const useTab = () => {
  const context = useContext(TabContext);
  if (!context) {
    throw new Error('useTab must be used within a TabDataProvider');
  }
  return context;
};

export const useScroll = () => {
  const context = useContext(ScrollContext);
  if (!context) {
    throw new Error('useScroll must be used within a TabDataProvider');
  }
  return context;
};

export const useSelection = () => {
  const context = useContext(SelectionContext);
  if (!context) {
    throw new Error('useSelection must be used within a TabDataProvider');
  }
  return context;
};

export const useAddressCache = () => {
  const context = useContext(AddressCacheContext);
  if (!context) {
    throw new Error('useAddressCache must be used within a TabDataProvider');
  }
  return context;
};

export const useCollapseState = () => {
  const context = useContext(CollapseStateContext);
  if (!context) {
    throw new Error('useCollapseState must be used within a TabDataProvider');
  }
  return context;
};
