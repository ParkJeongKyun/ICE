import type { TabData } from '@/types';
import { isValidLocation } from '@/utils/getAddress';

/** 아래 칸에서 헥스와 번갈아 보는 분석의 부분 */
export type PartId =
  | 'plain'
  | 'preview'
  | 'summary'
  | 'headers'
  | 'sections'
  | 'directories'
  | 'imports'
  | 'signing'
  | 'tags'
  | 'map'
  | 'structure'
  | 'text';

/** 이 파일에서 볼 것이 있는 분석의 부분들 (글로 보기 plain과 그림 preview는 따로) */
export function partsOf(tab?: TabData[string]): PartId[] {
  if (!tab) return [];
  const { peData: pe, exifInfo: exif, textChunkData } = tab;
  const parts: [PartId, unknown][] = pe
    ? [
        ['summary', true],
        ['headers', true],
        ['sections', pe.sections?.length],
        ['directories', pe.dataDirectories?.length],
        ['imports', pe.imports?.length || pe.exports?.length],
        ['signing', true],
      ]
    : [
        ['tags', exif],
        // 좌표가 있거나, 있는데 읽지 못한 이유가 있을 때
        [
          'map',
          exif?.location?.problem ||
            isValidLocation(exif?.location?.lat, exif?.location?.lng),
        ],
        ['structure', exif],
        ['text', textChunkData],
      ];
  return parts.filter(([, has]) => has).map(([id]) => id);
}
