import { useCallback } from 'react';
import { useDisk } from '@/contexts/DiskContext/DiskContext';
import { useFileProcessor } from '@/hooks/useFileProcessor';
import eventBus from '@/types/eventBus';
import { groupFiles } from '@/utils/diskImage';

/** 한 번에 여는 최대 수 (폴더째 끌어다 놓아 탭이 끝없이 생기지 않게) */
const MAX_OPEN = 20;

/** 고른 파일들을 엶: 파일마다 탭 하나, 나뉜 E01은 모아서 하나로 */
export function useOpenFiles() {
  const { processFile } = useFileProcessor();
  const { bringSegments } = useDisk();
  return useCallback(
    async (files: File[]) => {
      const groups = groupFiles(files);
      if (groups.length > MAX_OPEN)
        eventBus.emit('toast', { code: 'OPEN_TOO_MANY' });
      let shown = false;
      for (const [main, ...rest] of groups.slice(0, MAX_OPEN)) {
        if (rest.length) bringSegments(main, rest);
        // 분석 워커는 한 번에 하나씩, 처음 열린 것을 보이고 나머지는 뒤에서 (보는 동안 화면이 바뀌지 않게)
        if (await processFile(main, undefined, !shown)) shown = true;
      }
    },
    [processFile, bringSegments]
  );
}
