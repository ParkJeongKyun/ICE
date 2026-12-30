'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useDisk } from '@/contexts/DiskContext/DiskContext';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import type { ExportSource } from '@/hooks/useDiskExport';
import { useLeaveGuard } from '@/hooks/useLeaveGuard';
import type { TabKey } from '@/types';
import type { DiskQueryRow } from '@/types/worker/analysis.worker.types';
import type { YaraMatch, YaraSource } from '@/types/yara';
import { diskReach } from '@/utils/diskReach';
import { ahead } from '@/utils/findAll';
import { YARA_LIMIT, YaraEngine, yaraWorkers } from '@/utils/yaraEngine';

/** 불러온 규칙 파일 (error: 쓸 수 없는 이유) */
export interface RuleFile extends YaraSource {
  error: string | null;
}

const sourceOf = ({ name, text, typed }: RuleFile): YaraSource => ({
  name,
  text,
  typed,
});

/** 검사하지 못한 이유 */
export type YaraProblem = 'tooLarge' | 'timeout' | 'unreadable' | 'failed';

/** 탭의 파일 하나를 검사한 상태 */
export type TabScan =
  | { status: 'running' }
  | { status: 'done'; matches: YaraMatch[] }
  | { status: 'problem'; problem: YaraProblem };

/** 이미지 안의 파일들을 검사한 상태 */
export interface ImageScan {
  /** 검사할 파일을 고른 이름·경로 (비었으면 모두) */
  target: string;
  status: 'running' | 'done' | 'cancelled' | 'failed';
  total: number;
  done: number;
  hits: { row: DiskQueryRow; matches: YaraMatch[] }[];
  /** 검사하지 못한 파일 */
  skipped: { row: DiskQueryRow; problem: YaraProblem }[];
  /** 읽지 못한 폴더나 파티션이 있어 대상에서 빠진 파일이 있을 수 있음 */
  incomplete: boolean;
  /** 검사를 시작할 때 이미지 안에서 볼 수 있던 것 (diskReach) */
  reach: string;
}

interface YaraContextType {
  rules: RuleFile[];
  /** 규칙을 준비하는 중 */
  preparing: boolean;
  /** 엔진을 받지 못함 */
  failed: boolean;
  /** 쓸 수 있는 규칙이 있음 */
  ready: boolean;
  addRules: (files: File[]) => Promise<void>;
  removeRules: (name: string) => void;
  /** 직접 쓰는 중인 규칙 (쓰는 칸을 닫았으면 null) */
  draft: string | null;
  setDraft: (text: string) => void;
  openDraft: (sample: string) => void;
  closeDraft: () => void;
  /** 쓴 규칙을 검사에 씀 (잘못된 것이 없으면 쓰는 칸을 닫음, 비웠으면 뺌) */
  applyDraft: (name: string) => Promise<void>;
  tabScans: Record<TabKey, TabScan>;
  scanTab: (key: TabKey, file: File) => Promise<void>;
  cancelTab: (key: TabKey) => void;
  imageScans: Record<string, ImageScan>;
  scanImage: (
    imageKey: string,
    target: string,
    prepare: () => Promise<ExportSource | null>
  ) => Promise<void>;
  cancelImage: (imageKey: string) => void;
}

const YaraContext = createContext<YaraContextType | undefined>(undefined);

/** 화면에 진행을 알리는 간격 */
const SHOW_MS = 200;

const problemOf = (error: unknown): YaraProblem => {
  const { message } = error as Error;
  if (['YARA_TOO_LARGE', 'DISK_FILE_TOO_LARGE'].includes(message))
    return 'tooLarge';
  if (message === 'YARA_TIMEOUT') return 'timeout';
  return message.startsWith('DISK_') ? 'unreadable' : 'failed';
};

/**
 * YARA 규칙 검사: 규칙은 브라우저에 저장하지 않고 이번에만 씀
 * 규칙을 바꾸면 앞의 결과는 지움 (다른 규칙의 결과로 보이지 않게)
 */
export const YaraProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { tabData } = useTab();
  const { images, losts, readFile } = useDisk();
  const reach = useRef<(key: string) => string>(() => '');
  reach.current = (key) => {
    const image = images.find((i) => i.key === key);
    return image ? diskReach(image, losts) : '';
  };
  const [rules, setRules] = useState<RuleFile[]>([]);
  const [draft, setDraft] = useState<string | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [failed, setFailed] = useState(false);
  const [tabScans, setTabScans] = useState<Record<TabKey, TabScan>>({});
  const [imageScans, setImageScans] = useState<Record<string, ImageScan>>({});
  const engine = useRef<YaraEngine | null>(null);
  const latest = useRef(rules);
  // 적용하지 않고 닫은 것 (다시 열면 그대로)
  const closed = useRef<string | null>(null);
  const openDraft = useCallback((sample: string) => {
    const typed = latest.current.find((r) => r.typed)?.text;
    setDraft(closed.current ?? typed ?? sample);
  }, []);
  const closeDraft = useCallback(() => {
    setDraft((now) => {
      closed.current = now;
      return null;
    });
  }, []);
  const pools = useRef(new Map<string, { stop: () => void }>());

  const usable = (list: RuleFile[]) => list.filter((r) => !r.error);

  /** 이 규칙들로 새로 준비 (그사이 또 바뀌면 앞의 것은 버림) */
  const prepare = useCallback(async (next: YaraSource[]) => {
    for (const pool of pools.current.values()) pool.stop();
    engine.current?.close();
    engine.current = null;
    latest.current = next.map((r) => ({ ...r, error: null }));
    setRules(latest.current);
    setTabScans({});
    setImageScans({});
    setFailed(false);
    setPreparing(next.length > 0);
    if (!next.length) return;
    const mine = new YaraEngine(next);
    engine.current = mine;
    try {
      const errors = await mine.compile();
      if (engine.current !== mine) return;
      latest.current = next.map((r, i) => ({ ...r, error: errors[i] }));
      setRules(latest.current);
    } catch {
      if (engine.current !== mine) return;
      setFailed(true);
    }
    setPreparing(false);
  }, []);

  const addRules = useCallback(
    async (files: File[]) => {
      const added = await Promise.all(
        files.map(async (f) => ({ name: f.name, text: await f.text() }))
      );
      const names = new Set(added.map((r) => r.name));
      // 같은 이름이면 새로 고른 것으로 바꿈
      await prepare([
        ...latest.current
          .filter((r) => r.typed || !names.has(r.name))
          .map(sourceOf),
        ...added,
      ]);
    },
    [prepare]
  );
  const removeRules = useCallback(
    (name: string) => {
      if (latest.current.some((r) => r.typed && r.name === name))
        closed.current = null;
      void prepare(latest.current.filter((r) => r.name !== name).map(sourceOf));
    },
    [prepare]
  );

  const applyDraft = useCallback(
    async (name: string) => {
      const text = draft ?? '';
      closed.current = null;
      const others = latest.current.filter((r) => !r.typed).map(sourceOf);
      await prepare(
        text.trim() ? [...others, { name, text, typed: true }] : others
      );
      // 준비하는 동안 더 고쳤으면 그대로 둠
      if (!latest.current.find((r) => r.typed)?.error)
        setDraft((now) => (now === text ? null : now));
    },
    [draft, prepare]
  );

  const scanTab = useCallback(async (key: TabKey, file: File) => {
    const mine = engine.current;
    if (!mine) return;
    const show = (state: TabScan) => {
      if (engine.current === mine)
        setTabScans((all) => ({ ...all, [key]: state }));
    };
    show({ status: 'running' });
    try {
      show({ status: 'done', matches: await mine.scan(file) });
    } catch (error) {
      if ((error as Error).message === 'YARA_CANCELLED') return;
      show({ status: 'problem', problem: problemOf(error) });
    }
  }, []);
  const cancelTab = useCallback((key: TabKey) => {
    // 엔진은 하나라 함께 기다리던 다른 탭의 검사도 끝남
    setTabScans((all) =>
      Object.fromEntries(
        Object.entries(all).filter(
          ([k, s]) => k !== key && s.status !== 'running'
        )
      )
    );
    engine.current?.cancel();
  }, []);

  useLeaveGuard(Object.values(imageScans).some((s) => s.status === 'running'));
  const cancelImage = useCallback((imageKey: string) => {
    pools.current.get(imageKey)?.stop();
  }, []);

  const scanImage = useCallback(
    async (
      imageKey: string,
      target: string,
      find: () => Promise<ExportSource | null>
    ) => {
      if (pools.current.has(imageKey)) return;
      let active = true;
      const engines: YaraEngine[] = [];
      const state: ImageScan = {
        target,
        status: 'running',
        total: 0,
        done: 0,
        hits: [],
        skipped: [],
        incomplete: false,
        reach: reach.current(imageKey),
      };
      let shown = 0;
      const show = (now = true) => {
        if (!now && performance.now() - shown < SHOW_MS) return;
        shown = performance.now();
        setImageScans((all) => ({
          ...all,
          [imageKey]: {
            ...state,
            hits: [...state.hits],
            skipped: [...state.skipped],
          },
        }));
      };
      const pool = {
        stop() {
          if (!active) return;
          active = false;
          pools.current.delete(imageKey);
          engines.forEach((e) => e.close());
          state.status = 'cancelled';
          show();
        },
      };
      pools.current.set(imageKey, pool);
      show();
      try {
        const source = await ahead(await find());
        if (!active) return;
        if (!source) throw new Error('DISK_SCAN_FAILED');
        state.total = source.total;
        state.incomplete = source.incomplete;
        show();
        const rows = source.rows[Symbol.asyncIterator]();
        const sources = usable(latest.current);
        let ready = 0;
        const work = async () => {
          const mine = new YaraEngine(sources);
          engines.push(mine);
          try {
            await mine.compile();
            ready++;
          } catch (error) {
            // 메모리가 모자라는 등 일부만 뜨지 못하면 나머지가 모두 검사함
            console.warn('[Yara] engine could not start:', error);
            mine.close();
            return;
          }
          while (active) {
            const { value: row, done } = await rows.next();
            if (done || !active) return;
            // 볼륨 크기로 적혀 있지만 내용이 없음 (모든 NTFS에 있어, 세면 늘 검사하지 못한 것이 있다고 나옴)
            if (row.entry.hole) {
              state.total--;
              continue;
            }
            try {
              if (row.entry.size > YARA_LIMIT)
                throw new Error('YARA_TOO_LARGE');
              const file = await readFile(imageKey, row);
              if (!active) return;
              const matches = await mine.scan(file);
              if (matches.length) state.hits.push({ row, matches });
            } catch (error) {
              if (!active) return;
              state.skipped.push({ row, problem: problemOf(error) });
            }
            state.done++;
            show(false);
          }
        };
        await Promise.all(
          Array.from(
            { length: Math.min(yaraWorkers(), Math.max(1, source.total)) },
            work
          )
        );
        if (!active) return;
        if (!ready) throw new Error('ENGINE_LOAD_FAILED');
        // 여러 엔진이 끝나는 대로 담았으므로 대상의 순서로
        const byPath = (a: { row: DiskQueryRow }, b: { row: DiskQueryRow }) =>
          a.row.partition - b.row.partition ||
          a.row.entry.path.localeCompare(b.row.entry.path);
        state.hits.sort(byPath);
        state.skipped.sort(byPath);
        state.status = 'done';
      } catch {
        if (!active) return;
        state.status = 'failed';
      }
      active = false;
      pools.current.delete(imageKey);
      engines.forEach((e) => e.close());
      show();
    },
    [readFile]
  );

  // 닫은 탭과 탐색기에서 뺀 이미지의 결과는 버림
  useEffect(() => {
    setTabScans((all) =>
      Object.keys(all).every((k) => tabData[k])
        ? all
        : Object.fromEntries(Object.entries(all).filter(([k]) => tabData[k]))
    );
  }, [tabData]);
  useEffect(() => {
    const open = new Set(images.map((i) => i.key));
    for (const [key, pool] of pools.current) if (!open.has(key)) pool.stop();
    setImageScans((all) =>
      Object.keys(all).every((k) => open.has(k))
        ? all
        : Object.fromEntries(Object.entries(all).filter(([k]) => open.has(k)))
    );
  }, [images]);
  useEffect(() => {
    const running = pools.current;
    return () => {
      for (const pool of running.values()) pool.stop();
      engine.current?.close();
    };
  }, []);

  const value = useMemo(
    () => ({
      rules,
      preparing,
      failed,
      ready: !preparing && !failed && usable(rules).length > 0,
      addRules,
      removeRules,
      draft,
      setDraft,
      openDraft,
      closeDraft,
      applyDraft,
      tabScans,
      scanTab,
      cancelTab,
      imageScans,
      scanImage,
      cancelImage,
    }),
    [
      rules,
      preparing,
      failed,
      addRules,
      removeRules,
      draft,
      setDraft,
      openDraft,
      closeDraft,
      applyDraft,
      tabScans,
      scanTab,
      cancelTab,
      imageScans,
      scanImage,
      cancelImage,
    ]
  );
  return <YaraContext.Provider value={value}>{children}</YaraContext.Provider>;
};

export const useYara = () => {
  const context = useContext(YaraContext);
  if (!context) throw new Error('useYara must be used within YaraProvider');
  return context;
};
