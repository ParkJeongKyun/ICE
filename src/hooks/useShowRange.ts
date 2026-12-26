import { useCallback, useEffect, useRef } from 'react';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import { useRefs } from '@/contexts/RefContext/RefContext';
import type { TabKey } from '@/types';
import eventBus from '@/types/eventBus';

/** 탭으로 바꾸고 헥스 뷰어에서 그 범위를 보여 줌 (북마크, WebMCP 도구) */
export function useShowRange() {
  const { activeKey, setActiveKey } = useTab();
  const { hexViewerRef } = useRefs();
  const active = useRef(activeKey);
  useEffect(() => {
    active.current = activeKey;
  });

  return useCallback(
    async (key: TabKey, offset: number, length: number) => {
      if (key !== active.current) {
        setActiveKey(key);
        // 탭이 바뀌어 헥스 뷰어가 다시 그려진 뒤 이동
        await new Promise((r) => setTimeout(r, 100));
      }
      eventBus.emit('showHex');
      hexViewerRef.current?.scrollToIndex(offset, length);
    },
    [setActiveKey, hexViewerRef]
  );
}
