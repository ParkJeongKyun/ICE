import type { useBookmarks } from '@/contexts/BookmarkContext/BookmarkContext';
import type {
  DiskImage,
  useDisk,
  usePartitionName,
} from '@/contexts/DiskContext/DiskContext';
import type { useWorker } from '@/contexts/WorkerContext/WorkerContext';
import type { useYara } from '@/contexts/YaraContext/YaraContext';
import type { useShowRange } from '@/hooks/useShowRange';
import type { TabData, TabKey } from '@/types';
import type {
  DiskImageInfo,
  DiskPartition,
} from '@/types/worker/analysis.worker.types';
import {
  hexPattern,
  MAX_PATTERN,
  textPatterns,
  type BytePattern,
} from '@/utils/byteSearch';

export type ToolAnnotations = {
  readOnlyHint?: boolean;
  untrustedContentHint?: boolean;
  consequentialHint?: boolean;
};

export type ToolDefinition = {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (args: Record<string, unknown>) => Promise<string>;
  annotations?: ToolAnnotations;
};

/** 도구가 실행될 때 읽는 최신 화면 상태 */
export type AppState = {
  tabData: TabData;
  activeKey: TabKey;
  tabOrder: TabKey[];
  analysisManager: ReturnType<typeof useWorker>['analysisManager'];
  hashManager: ReturnType<typeof useWorker>['hashManager'];
  // 엔진을 불러오거나 막 추가한 파일을 분석하는 중 (분석이 끝나야 탭이 생김)
  isAnalyzing: boolean;
  showRange: ReturnType<typeof useShowRange>;
  // 디스크 이미지 탐색기 (이미지 목록, 폴더 읽기, 파일 열기)
  disk: ReturnType<typeof useDisk>;
  partitionName: ReturnType<typeof usePartitionName>;
  yara: ReturnType<typeof useYara>;
  bookmarks: ReturnType<typeof useBookmarks>;
};

/** 인자로 받은 이름을 화면의 것으로 바꿈 (없으면 이유를 예외로) */
export interface Resolvers {
  tab: (tab: unknown) => { key: TabKey; data: TabData[string] };
  image: (image: unknown) => { image: DiskImage; info: DiskImageInfo };
  partition: (info: DiskImageInfo, partition: unknown) => DiskPartition;
}

// 파일에서 나온 값이 들어 있는 결과: 에이전트가 그 안의 지시문을 따르지 않도록 표시
export const READ_ONLY: ToolAnnotations = {
  readOnlyHint: true,
  untrustedContentHint: true,
};
/** 파일은 바꾸지 않지만 화면을 바꿈 */
export const CHANGES_VIEW: ToolAnnotations = {
  readOnlyHint: false,
  untrustedContentHint: true,
  consequentialHint: false,
};

export const imageArg = {
  type: 'string',
  description:
    'Disk image key or file name from ice_disk_list. Omit when only one image is in the explorer.',
};
export const partitionArg = {
  type: 'integer',
  minimum: 0,
  description:
    'Partition index from ice_disk_list. Omit to use the first partition with a readable filesystem.',
};
export const tabArg = {
  type: 'string',
  description:
    'Tab key or file name from ice_list_files. Omit to use the file currently shown.',
};
export const startArg = {
  type: 'integer',
  minimum: 0,
  description: 'Skip this many results',
};

export const json = (value: unknown) => JSON.stringify(value, null, 2);
export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** 오래 걸리는 일을 한 번의 호출에서 기다리는 시간 (에이전트 쪽의 시간 제한보다 짧게) */
export const CALL_WAIT_MS = 25_000;
export const AGAIN =
  'Still working. Call again with the same arguments to get the result.';

/** "진행 중"이라고 답한 일들: 다음에 부를 때까지의 사이에 멈췄으면 새로 시작하지 않고 알림 */
export function createPending() {
  const waiting = new Set<string>();
  return {
    add: (id: string) => void waiting.add(id),
    /** 하던 일이 이어지고 있지 않으면 이유를 예외로 (running: 하는 중이거나 끝남) */
    check(id: string, running: boolean, failed: boolean) {
      if (!waiting.delete(id) || running) return;
      throw new Error(
        failed
          ? 'The job failed while ICE was working on it. Calling again starts it over.'
          : 'The user stopped this job in ICE. Ask before starting it again (calling again starts it over).'
      );
    },
  };
}

/** 끝날 때까지 기다림, 시간이 다 되면 거짓 (일은 계속됨) */
export async function settled(busy: () => boolean) {
  for (const until = Date.now() + CALL_WAIT_MS; Date.now() < until; ) {
    await sleep(150);
    if (!busy()) return true;
  }
  return false;
}

/**
 * 화면의 일을 시작하고(start가 있으면) 끝날 때까지 기다림, 시간이 다 되면 거짓
 * 시작한 뒤에도 화면의 상태는 잠시 앞의 것이므로, 바뀌기 전의 것을 결과로 보지 않음
 */
export function follow<T>(
  get: () => T | undefined,
  running: (now: T) => boolean,
  start?: () => unknown
) {
  const before = get();
  let fresh = !start;
  void start?.();
  return settled(() => {
    const now = get();
    fresh ||= now !== before;
    return !fresh || (now !== undefined && running(now));
  });
}

/** 찾을 글이나 헥스를 패턴으로 (잘못 썼으면 이유를 예외로) */
export function patternsOf(args: Record<string, unknown>): {
  query: string;
  patterns: BytePattern[];
} {
  const query = String(args.pattern ?? '');
  const pattern = args.encoding === 'hex' ? hexPattern(query) : null;
  if (typeof pattern === 'string')
    throw new Error(
      'Hex pattern must be pairs of hex digits or ? wildcards with at least one fixed byte, e.g. "4D 5A ?? 00"'
    );
  const patterns = pattern
    ? [pattern]
    : textPatterns(query, Boolean(args.ignoreCase));
  if (!patterns.some((p) => p.cells.length))
    throw new Error('Pattern is empty');
  if (patterns.some((p) => p.cells.length > MAX_PATTERN))
    throw new Error(`Pattern is longer than ${MAX_PATTERN} bytes`);
  return { query, patterns };
}
