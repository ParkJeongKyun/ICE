import { useCallback, useEffect, useRef, useState } from 'react';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import { useWorker } from '@/contexts/WorkerContext/WorkerContext';
import type { TabKey } from '@/types';
import type {
  BytePattern,
  SearchCursor,
  SearchMatch,
} from '@/utils/byteSearch';

/** 한 탭의 검색 결과 */
export interface TabSearch {
  /** 찾은 검색어 (칸에 적힌 글자는 그 뒤에 바뀌었을 수 있음) */
  query: string;
  /** 검색어와 조건: 같은 검색을 다시 누르면 다음 결과로 */
  id: string;
  patterns: BytePattern[];
  matches: SearchMatch[];
  current: number;
  next?: SearchCursor;
}

/** 파일 전체 검색: 결과를 탭마다 들고 있음 */
export function useSearch(show: (match: SearchMatch) => void) {
  const { activeKey, activeData, tabData } = useTab();
  const { analysisManager } = useWorker();
  const [results, setResults] = useState<Record<TabKey, TabSearch>>({});
  const [searching, setSearching] = useState(false);
  const active = useRef(activeKey);
  active.current = activeKey;
  const file = activeData?.file;

  // 닫은 탭의 결과는 버림
  useEffect(() => {
    setResults((all) => {
      const kept = Object.entries(all).filter(([key]) => tabData[key]);
      return kept.length === Object.keys(all).length
        ? all
        : Object.fromEntries(kept);
    });
  }, [tabData]);

  const clear = useCallback((key: TabKey) => {
    setResults(({ [key]: _, ...rest }) => rest);
  }, []);

  /** 찾기 (more: 앞의 결과에 이어서) */
  const search = useCallback(
    async (
      what: Pick<TabSearch, 'query' | 'id' | 'patterns'>,
      more?: TabSearch
    ) => {
      if (!file || !analysisManager) return;
      const key = activeKey;
      // 실패·취소했을 때 앞의 결과를 새 검색어의 결과로 보이지 않게
      if (!more) clear(key);
      setSearching(true);
      try {
        const { data } = await analysisManager.execute('SEARCH', {
          file,
          patterns: what.patterns,
          from: more?.next,
        });
        const before = more?.matches ?? [];
        setResults((all) => ({
          ...all,
          [key]: {
            ...what,
            matches: [...before, ...data.matches],
            next: data.next,
            current: before.length,
          },
        }));
        if (data.matches.length && active.current === key)
          show(data.matches[0]);
      } catch {
        // 실패·취소·시간 초과는 WorkerContext가 알림
      } finally {
        setSearching(false);
      }
    },
    [file, analysisManager, activeKey, clear, show]
  );

  const result = results[activeKey] as TabSearch | undefined;
  const select = useCallback(
    (index: number) => {
      if (!result?.matches.length) return;
      const { length } = result.matches;
      const current = (index + length) % length;
      setResults((all) => ({ ...all, [activeKey]: { ...result, current } }));
      show(result.matches[current]);
    },
    [activeKey, result, show]
  );

  return {
    result,
    searching,
    search,
    select,
    clear: useCallback(() => clear(activeKey), [clear, activeKey]),
    cancel: useCallback(
      // 검색만 그만둠 (그사이 연 파일의 분석이 기다리고 있을 수 있음)
      () => analysisManager?.cancel('SEARCH_CANCELLED', (p) => 'patterns' in p),
      [analysisManager]
    ),
  };
}
