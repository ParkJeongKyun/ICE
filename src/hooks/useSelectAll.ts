import { useCallback } from 'react';
import { useSelection, useTab } from '@/contexts/TabDataContext/TabDataContext';

/**
 * 보고 있는 탭의 파일 전체를 고름 (헥스 뷰어와 텍스트 보기의 Ctrl·⌘+A)
 * 커서는 그대로 두어 보던 자리가 옮겨 가지 않게 함
 */
export function useSelectAll() {
  const { setSelectionStates } = useSelection();
  const { activeKey } = useTab();
  return useCallback(
    (size: number) => {
      if (!size) return;
      setSelectionStates((prev) => ({
        ...prev,
        [activeKey]: {
          ...prev[activeKey],
          cursor: prev[activeKey]?.cursor ?? 0,
          start: 0,
          end: size - 1,
          isDragging: false,
          dragStart: null,
        },
      }));
    },
    [activeKey, setSelectionStates]
  );
}
