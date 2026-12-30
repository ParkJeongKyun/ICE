import { useCallback, useRef, useState } from 'react';
import type { WorkerManager } from '@/utils/WorkerManager';
import type { DiskImage } from '@/contexts/DiskContext/DiskContext';
import type {
  DiskImageInfo,
  DiskLostStep,
} from '@/types/worker/analysis.worker.types';

/** 빈 자리에서 주인 없는 폴더를 찾은 상태 */
export type DiskLost = Omit<DiskLostStep, 'done'> & {
  status: 'running' | 'done' | 'failed' | 'cancelled';
  /** 찾은 것은 세션에 있음 (워커가 다시 시작돼 세션이 바뀌면 다시 찾아야 함) */
  session: number;
  /** 다시 찾는 중이거나 그만뒀을 때: 앞서 끝까지 찾아 목록에 남아 있는 것 */
  kept?: Pick<DiskLost, 'session' | 'folders' | 'files'>;
  /** 결과 줄을 닫음 */
  seen?: boolean;
};

/** 빠른 포맷한 USB 등에서 찾을 수 있는 파일시스템 */
export const canFindLost = (fs: string) => /^(fat(12|16|32)|exfat)$/.test(fs);
export const lostKey = (imageKey: string, partition: number) =>
  `${imageKey}|${partition}`;

/**
 * FAT·exFAT 파티션의 빈 자리에 남은 옛 폴더 찾기: 디스크를 끝까지 읽어야 하므로 사용자가 시작함
 * 찾은 것은 맨 위 폴더의 $OrphanFiles에 보이므로, 끝나면 onFound로 목록을 다시 읽게 함
 */
export function useDiskLost(
  getDiskManager: () => WorkerManager,
  imageOf: (key: string) => DiskImage | undefined,
  withSession: <T>(
    image: DiskImage,
    run: (info: DiskImageInfo) => Promise<T>
  ) => Promise<T>,
  onFound: (imageKey: string, partition: number) => void
) {
  const [losts, setLosts] = useState<Record<string, DiskLost>>({});
  const running = useRef(new Map<string, symbol>());
  const finished = useRef(new Map<string, DiskLost['kept']>());

  const findLost = useCallback(
    async (imageKey: string, partition: number) => {
      const key = lostKey(imageKey, partition);
      const image = imageOf(imageKey);
      if (!image?.info || running.current.has(key)) return;
      const run = Symbol(key);
      running.current.set(key, run);
      const active = () => running.current.get(key) === run;
      let state: DiskLost = {
        status: 'running',
        session: image.info.session,
        read: 0,
        total: 0,
        folders: 0,
        files: 0,
        partial: false,
        kept: finished.current.get(key),
      };
      const show = (part: Partial<DiskLost>) => {
        if (!active()) return;
        state = { ...state, ...part };
        setLosts((all) => ({ ...all, [key]: state }));
      };
      show({});
      try {
        await withSession(image, async ({ session }) => {
          show({ session });
          for (let restart = true, ended = false; active() && !ended; ) {
            const { data } = await getDiskManager().execute('DISK_LOST', {
              session,
              partition,
              restart,
            });
            restart = false;
            const { done, ...step } = data;
            ended = done;
            if (!done) show({ ...step, session });
            else if (
              active() ||
              (!running.current.has(key) && imageOf(imageKey))
            ) {
              // 취소를 눌렀어도 이미 끝났으면 찾은 것이 목록에 들어가 있음
              state = { ...step, session, status: 'done' };
              const { folders, files } = step;
              finished.current.set(key, { session, folders, files });
              setLosts((all) => ({ ...all, [key]: state }));
              onFound(imageKey, partition);
            }
          }
        });
      } catch {
        show({ status: 'failed' });
      } finally {
        if (active()) running.current.delete(key);
      }
    },
    [getDiskManager, imageOf, withSession, onFound]
  );

  const cancelLost = useCallback((imageKey: string, partition: number) => {
    const key = lostKey(imageKey, partition);
    if (!running.current.delete(key)) return;
    setLosts((all) => ({
      ...all,
      [key]: { ...all[key], status: 'cancelled' },
    }));
  }, []);

  /** 결과를 보고 줄을 닫음 (찾은 것은 그대로) */
  const hideLost = useCallback((imageKey: string, partition: number) => {
    const key = lostKey(imageKey, partition);
    setLosts((all) =>
      all[key] ? { ...all, [key]: { ...all[key], seen: true } } : all
    );
  }, []);

  /** 탐색기에서 뺀 이미지의 것 */
  const forgetLost = useCallback((imageKey: string) => {
    const mine = (key: string) => key.startsWith(`${imageKey}|`);
    for (const key of running.current.keys())
      if (mine(key)) running.current.delete(key);
    setLosts((all) =>
      Object.fromEntries(Object.entries(all).filter(([key]) => !mine(key)))
    );
  }, []);

  /** 이미지를 다시 열어 찾은 것이 사라짐 */
  const dropLost = useCallback(
    (keys: string[]) =>
      setLosts((all) =>
        Object.fromEntries(
          Object.entries(all).filter(([key]) => !keys.includes(key))
        )
      ),
    []
  );

  return { losts, findLost, cancelLost, hideLost, forgetLost, dropLost };
}
