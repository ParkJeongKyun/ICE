import { useTab } from '@/contexts/TabDataContext/TabDataContext';

/** 가운데에서 볼 수 있는 분석 */
export type FileAnalysisKind = 'pe' | 'image';

/** 지금 탭의 파일에 보여 줄 분석이 있는지 */
export function useFileAnalysis(): FileAnalysisKind | null {
  const { activeData } = useTab();
  if (activeData?.peData) return 'pe';
  return activeData?.exifInfo || activeData?.textChunkData ? 'image' : null;
}
