import { useCallback } from 'react';
import { useDisk, type DiskPlace } from '@/contexts/DiskContext/DiskContext';
import type { DiskQueryRow } from '@/types/worker/analysis.worker.types';
import { parentPath } from '@/utils/diskImage';

/** 찾기 창들의 줄: 이미지 안의 자리, 열기(폴더면 들어감), 든 폴더에서 보기 */
export function useOpenRow(imageKey: string) {
  const { openFile, select, reveal } = useDisk();
  const placeOf = useCallback(
    ({ partition, entry }: DiskQueryRow): DiskPlace => ({
      imageKey,
      partition,
      path: entry.path,
    }),
    [imageKey]
  );
  /** 파일이면 연 탭의 키 */
  const openRow = useCallback(
    async (row: DiskQueryRow) => {
      const place = placeOf(row);
      if (!row.entry.dir) return openFile(place, row.entry);
      select(place);
      reveal(place);
      return null;
    },
    [placeOf, openFile, select, reveal]
  );
  const showInFolder = useCallback(
    (row: DiskQueryRow) => {
      const place = placeOf(row);
      select({ ...place, path: parentPath(place.path) });
      reveal(place, false);
    },
    [placeOf, select, reveal]
  );
  return { placeOf, openRow, showInFolder };
}
