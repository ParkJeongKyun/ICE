import { useCallback, useRef, useState } from 'react';
import type { WorkerManager } from '@/utils/WorkerManager';
import type { DiskImage } from '@/contexts/DiskContext/DiskContext';
import type {
  DiskImageInfo,
  DiskQuery,
  DiskQueryResult,
  DiskScanAction,
  DiskScanStep,
} from '@/types/worker/analysis.worker.types';

/** 이미지 전체를 훑은 상태 (전체 찾기·타임라인의 색인) */
export type DiskScan = Omit<DiskScanStep, 'done'> & {
  status: 'running' | 'done' | 'failed' | 'cancelled';
  /** 파일마다 내용의 형식도 확인하는 중 */
  check?: boolean;
};

const EMPTY = {
  entries: 0,
  folders: 0,
  failed: 0,
  capped: false,
  unchecked: 0,
};

/**
 * 이미지 전체 색인: 처음 찾을 때 모든 폴더를 읽어 디스크 워커 안에 만들고, 그 뒤로는 그 색인에서 찾음
 * 워커가 다시 시작되면 색인도 사라지므로 다음에 찾을 때 다시 만듦
 */
export function useDiskScan(
  getDiskManager: () => WorkerManager,
  imageOf: (key: string) => DiskImage | undefined,
  withSession: <T>(
    image: DiskImage,
    run: (info: DiskImageInfo) => Promise<T>
  ) => Promise<T>
) {
  const [scans, setScans] = useState<Record<string, DiskScan>>({});
  const running = useRef(
    new Map<string, { run: symbol; check: boolean; done: Promise<boolean> }>()
  );

  const setScan = useCallback(
    (key: string, state?: DiskScan) =>
      setScans(({ [key]: _, ...rest }) =>
        state ? { ...rest, [key]: state } : rest
      ),
    []
  );

  /** 상태를 지움 (탐색기에서 뺌), 훑는 중이면 그만둠 */
  const forgetScan = useCallback(
    (key: string) => {
      running.current.delete(key);
      setScan(key);
    },
    [setScan]
  );

  /** 목록이 달라져 앞의 색인을 못 씀 (만드는 중이면 워커가 처음부터 다시 만듦) */
  const staleScan = useCallback(
    (key: string) => {
      if (!running.current.has(key)) setScan(key);
    },
    [setScan]
  );

  /** 훑는 중이면 그만두고, 다시 읽으라고 할 때까지 그대로 둠 */
  const cancelScan = useCallback(
    (key: string) => {
      if (running.current.delete(key))
        setScan(key, { status: 'cancelled', ...EMPTY });
    },
    [setScan]
  );

  /**
   * 색인을 만듦 (만드는 중이면 그것을 기다림), 끝까지 만들었으면 참
   * check: 파일마다 내용의 형식까지 확인 (확장자 검사, 더 오래 걸림)
   */
  const scan = useCallback(
    (key: string, check: boolean): Promise<boolean> => {
      const pending = running.current.get(key);
      // 확인하지 않는 색인을 만드는 중이면 끝난 뒤 확인하며 다시 (그사이 다른 찾기는 그 색인으로)
      if (pending)
        return pending.check || !check
          ? pending.done
          : pending.done.then((ok) => ok && scan(key, check));
      const image = imageOf(key);
      if (!image?.info) return Promise.resolve(false);
      const run = Symbol(key);
      const active = () => running.current.get(key)?.run === run;
      const show = (state: DiskScan) => active() && setScan(key, state);
      const work = async () => {
        try {
          return await withSession(image, async ({ session }) => {
            show({ status: 'running', check, ...EMPTY });
            const next = (step: DiskScanAction) =>
              getDiskManager().execute('DISK_SCAN', { session, step, check });
            for (let step: DiskScanAction = 'start'; active(); step = 'next') {
              const { data } = await next(step);
              const { done, ...sum } = data;
              show({ status: done ? 'done' : 'running', check, ...sum });
              if (done) return active();
            }
            // 만들다 만 색인을 버림 (그사이 새로 만들기 시작했으면 그것이 이미 대신함)
            if (!running.current.has(key)) next('stop').catch(() => undefined);
            return false;
          });
        } catch {
          show({ status: 'failed', ...EMPTY });
          return false;
        } finally {
          if (active()) running.current.delete(key);
        }
      };
      // work가 곧바로 active()를 보므로 먼저 자리를 만듦
      const entry = { run, check, done: Promise.resolve(false) };
      running.current.set(key, entry);
      entry.done = work();
      return entry.done;
    },
    [getDiskManager, imageOf, setScan, withSession]
  );

  /** 색인에서 찾음 (색인이 없으면 먼저 만듦), 만들지 못했거나 그만뒀으면 null (이유는 scans에) */
  const query = useCallback(
    async (
      key: string,
      q: DiskQuery,
      offset: number,
      length: number
    ): Promise<DiskQueryResult | null> => {
      // 지워진 폴더를 찾아 색인이 막 버려졌으면 다시 만들어 찾음 (끝없이 되풀이하지 않게 몇 번만)
      for (let tries = 0; ; tries++) {
        const image = imageOf(key);
        if (!image?.info) return null;
        try {
          const { data } = await withSession(image, ({ session }) =>
            getDiskManager().execute('DISK_QUERY', {
              session,
              query: q,
              offset,
              length,
            })
          );
          return data;
        } catch (err) {
          if ((err as Error).message !== 'DISK_NOT_SCANNED' || tries > 2) {
            if (imageOf(key)) setScan(key, { status: 'failed', ...EMPTY });
            return null;
          }
          if (!(await scan(key, q.kind === 'mismatch'))) return null;
        }
      }
    },
    [getDiskManager, imageOf, scan, setScan, withSession]
  );

  /** 그만뒀거나 실패한 상태를 지워 다음에 찾을 때 다시 읽게 */
  const retryScan = useCallback(
    (key: string) =>
      setScans((prev) => {
        if (!['failed', 'cancelled'].includes(prev[key]?.status)) return prev;
        const { [key]: _, ...rest } = prev;
        return rest;
      }),
    []
  );

  return { scans, cancelScan, forgetScan, staleScan, retryScan, query };
}
