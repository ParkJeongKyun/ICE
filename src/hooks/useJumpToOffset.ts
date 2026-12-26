import { useCallback } from 'react';
import { useRefs } from '@/contexts/RefContext/RefContext';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import eventBus from '@/types/eventBus';

/** 지금 파일의 오프셋으로 헥스 뷰어를 옮기고 length만큼 고름 (파일 밖이면 알림) */
export const useJumpToOffset = () => {
  const { hexViewerRef } = useRefs();
  const { activeData } = useTab();
  const size = activeData?.file.size ?? 0;

  return useCallback(
    (offset: number, length: number = 1) => {
      if (!(offset >= 0 && offset < size)) {
        eventBus.emit('toast', { code: 'SEARCH_OFFSET_OUT_OF_RANGE' });
        return;
      }
      eventBus.emit('showHex');
      hexViewerRef.current?.scrollToIndex(offset, length);
    },
    [hexViewerRef, size]
  );
};
