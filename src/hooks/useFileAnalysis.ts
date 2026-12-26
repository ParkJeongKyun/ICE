import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';

/** 표가 넓어 가운데에서 볼 수 있는 분석 */
export type FileAnalysisKind = 'pe';

/** 지금 탭의 파일에 그런 분석이 있는지 (설정에서 끈 것은 없는 것으로) */
export function useFileAnalysis(): FileAnalysisKind | null {
  const { activeData } = useTab();
  const { info } = useConfig().config.ui.panelVisibility;
  return info.enabled && info.peInfo && activeData?.peData ? 'pe' : null;
}
