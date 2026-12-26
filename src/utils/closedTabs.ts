import type { SelectionState } from '@/contexts/TabDataContext/TabDataContext';
import type { DiskSource, TabData } from '@/types';

type Tab = TabData[string];
type Analysis = Pick<
  Tab,
  | 'fileInfo'
  | 'exifInfo'
  | 'textChunkData'
  | 'peData'
  | 'engines'
  | 'analysis'
  | 'textEncoding'
>;

/** 닫은 탭이 남긴 것: 분석 결과와 보던 자리 */
export interface ClosedTab {
  /** 다시 써도 되는 분석 결과 (없으면 새로 분석) */
  analysis?: Analysis;
  /** 헥스 뷰어의 맨 윗줄 (줄 폭이 바뀌어도 같은 자리이게 바이트로) */
  offset: number;
  selection?: SelectionState;
  collapse?: Record<string, boolean>;
}

/** 이미지 안의 파일은 이만큼만 기억 (수천 개를 넘겨 봐도 메모리가 계속 늘지 않게) */
export const MAX_KEPT = 200;

const pathKey = (s: DiskSource) =>
  `${s.imageKey}|${s.partition}|${s.entry.path}`;

/**
 * 닫은 탭을 기억해, 탐색기에서 다시 열 때 분석을 다시 하지 않고 보던 자리로
 * (이 브라우저 창의 메모리에만, 파일의 내용은 담지 않음)
 * - 직접 연 파일: 탐색기에서 제거하면 파일과 함께 사라짐
 * - 이미지 안의 파일: 이미지에서 다시 꺼내므로, 기록이 닫을 때와 똑같을 때만 같은 파일로 봄
 */
export class ClosedTabs {
  private files = new WeakMap<File, ClosedTab>();
  private inside = new Map<string, ClosedTab & { entry: string }>();

  keep(tab: Tab, place: Omit<ClosedTab, 'analysis'>) {
    const { analysis, diskSource: source } = tab;
    const kept: ClosedTab = {
      ...place,
      // 실패했거나 엔진이 없어 건너뛴 것은 다음에 다시 해 봄
      ...(analysis &&
        analysis !== 'failed' &&
        analysis !== 'loading' && {
          analysis: {
            fileInfo: tab.fileInfo,
            exifInfo: tab.exifInfo,
            textChunkData: tab.textChunkData,
            peData: tab.peData,
            engines: tab.engines,
            analysis,
            textEncoding: tab.textEncoding,
          },
        }),
    };
    if (!source) {
      this.files.set(tab.file, kept);
      return;
    }
    const key = pathKey(source);
    this.inside.delete(key);
    this.inside.set(key, { ...kept, entry: JSON.stringify(source.entry) });
    if (this.inside.size > MAX_KEPT)
      this.inside.delete(this.inside.keys().next().value!);
  }

  find(file: File, source?: DiskSource): ClosedTab | undefined {
    if (!source) return this.files.get(file);
    const kept = this.inside.get(pathKey(source));
    return kept?.entry === JSON.stringify(source.entry) ? kept : undefined;
  }

  /** 이미지를 탐색기에서 뺐거나 다시 엶 */
  forgetImage(imageKey: string) {
    for (const key of this.inside.keys())
      if (key.startsWith(`${imageKey}|`)) this.inside.delete(key);
  }
}
