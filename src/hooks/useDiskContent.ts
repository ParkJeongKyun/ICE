import { useCallback, useRef, useState } from 'react';
import type { WorkerManager } from '@/utils/WorkerManager';
import type { DiskImage } from '@/contexts/DiskContext/DiskContext';
import type {
  DiskFileMatch,
  DiskImageInfo,
  DiskOwner,
  DiskSpot,
} from '@/types/worker/analysis.worker.types';
import {
  MAX_MATCHES,
  type BytePattern,
  type SearchCursor,
  type SearchMatch,
} from '@/utils/byteSearch';
import { bestOwner } from '@/utils/diskContent';

/** 찾은 것 하나 */
export interface ContentRow {
  match: SearchMatch;
  /** 디스크의 위치 (압축되거나 조각난 파일의 내용에서 찾았으면 없음) */
  disk?: number;
  /** 모든 파일과 맞춰 봄 (멈추면 자리의 쓰임만 알고 주인은 모를 수 있음) */
  placed?: boolean;
  /** 그 자리의 쓰임 (주인을 찾기 전이면 없음) */
  spot?: DiskSpot;
  /** 그 자리가 든 파일 */
  owner?: Omit<DiskOwner, 'hit' | 'rank'>;
}

export interface ContentQuery {
  query: string;
  id: string;
  patterns: BytePattern[];
}

/** 이미지 하나의 내용 찾기 상태 */
export interface DiskContent extends ContentQuery {
  /** reading: 디스크를 훑는 중, locating: 어느 파일인지 찾고 압축된 파일을 보는 중 */
  status: 'reading' | 'locating' | 'done' | 'failed' | 'cancelled';
  percent: number;
  rows: ContentRow[];
  /** 최대 개수에서 멈췄으면 이어서 찾을 자리 */
  next?: SearchCursor;
  /** 손상되어 읽지 못한 크기 */
  damaged: number;
  /** 읽지 못했거나 일부만 읽은 폴더, 읽지 못한 파일 */
  failed: number;
  unread: number;
  /** 압축되거나 조각난 파일에서 찾은 것이 너무 많아 멈춤 */
  capped: boolean;
}

/** 한 번에 읽는 크기 (이만큼마다 진행률을 알리고 그만둘 수 있음) */
const FIND_STEP = 32 * 1024 * 1024;

const sorted = (rows: ContentRow[]) =>
  [...rows].sort((a, b) => (a.disk ?? Infinity) - (b.disk ?? Infinity));

/**
 * 디스크 이미지 전체의 내용에서 찾기 (지워진 자리와 빈 곳까지)
 * 1. 디스크를 처음부터 끝까지 이어서 훑음
 * 2. 모든 파일을 훑어 찾은 자리가 어느 파일인지 알아내고, 이어서 훑는 것으로는 못 찾는 파일(압축, 조각남)의 내용도 봄
 */
export function useDiskContent(
  getDiskManager: () => WorkerManager,
  imageOf: (key: string) => DiskImage | undefined,
  withSession: <T>(
    image: DiskImage,
    run: (info: DiskImageInfo) => Promise<T>
  ) => Promise<T>
) {
  const [contents, setContents] = useState<Record<string, DiskContent>>({});
  const running = useRef(new Map<string, symbol>());

  const forgetContent = useCallback((key: string) => {
    running.current.delete(key);
    setContents(({ [key]: _, ...rest }) => rest);
  }, []);

  const cancelContent = useCallback((key: string) => {
    if (!running.current.delete(key)) return;
    setContents((all) => ({
      ...all,
      [key]: { ...all[key], status: 'cancelled' },
    }));
  }, []);

  /** 찾기 (more: 최대 개수에서 멈춘 앞의 결과에 이어서) */
  const findContent = useCallback(
    async (key: string, what: ContentQuery, more?: DiskContent) => {
      const image = imageOf(key);
      if (!image?.info) return;
      const run = Symbol(key);
      running.current.set(key, run);
      const active = () => running.current.get(key) === run;
      // 어느 파일인지 알아내기 전에 멈춘 것은 이어서 할 때 함께 알아냄
      const unplaced = (r: ContentRow) => r.disk !== undefined && !r.placed;
      const before = more?.rows.filter((r) => !unplaced(r)) ?? [];
      let state: DiskContent = {
        query: what.query,
        id: what.id,
        patterns: what.patterns,
        status: 'reading',
        percent: more?.percent ?? 0,
        rows: more?.rows ?? [],
        next: more?.next,
        damaged: more?.damaged ?? 0,
        failed: 0,
        unread: 0,
        capped: false,
      };
      const show = (part: Partial<DiskContent>) => {
        if (!active()) return;
        state = { ...state, ...part };
        setContents((all) => ({ ...all, [key]: state }));
      };
      show({});
      const { patterns } = what;
      try {
        const found = more?.rows.filter(unplaced).map((r) => r.match) ?? [];
        let cursor = more?.next ?? patterns.map(() => 0);
        let ended = false;
        // 워커가 다시 시작돼도 cursor부터 이어서
        await withSession(image, async ({ session, size }) => {
          while (active() && !ended && found.length < MAX_MATCHES) {
            const { data } = await getDiskManager().execute('DISK_FIND', {
              session,
              size,
              patterns,
              from: cursor,
              length: FIND_STEP,
              max: MAX_MATCHES - found.length,
            });
            found.push(...data.matches);
            ended = !data.next;
            if (data.next) cursor = data.next;
            show({
              // 여기서 멈춰도 이어서 찾을 수 있게
              next: data.next,
              percent: Math.min(
                99,
                Math.floor((Math.min(...cursor) / size) * 100)
              ),
              damaged: state.damaged + data.damaged,
              ...(data.matches.length && {
                rows: [
                  ...before,
                  ...found.map((match) => ({ match, disk: match.index })),
                ],
              }),
            });
          }
        });
        if (!active()) return;
        show({
          status: 'locating',
          percent: ended ? 100 : state.percent,
          next: ended ? undefined : cursor,
        });

        await withSession(image, async ({ session }) => {
          // 세션을 잃어 다시 하면 처음부터
          let spots: DiskSpot[] = [];
          const owners = found.map((): DiskOwner[] => []);
          const inFiles: DiskFileMatch[] = [];
          let placed = false;
          const rows = () =>
            sorted([
              ...before,
              ...found.map(
                (match, i): ContentRow => ({
                  match,
                  disk: match.index,
                  spot: spots[i],
                  placed,
                  owner: bestOwner(owners[i]),
                })
              ),
              ...inFiles.map(
                ({ match, partition, entry }): ContentRow => ({
                  match,
                  owner: { partition, entry, offset: match.index },
                })
              ),
            ]);
          for (let first = true, done = false; active() && !done; ) {
            const { data } = await getDiskManager().execute('DISK_LOCATE', {
              session,
              offsets: first ? found.map((m) => m.index) : null,
              // 압축되거나 조각난 파일은 디스크를 끝까지 훑은 뒤 한 번만
              patterns: ended ? patterns : undefined,
            });
            first = false;
            ({ done } = data);
            placed = done;
            if (data.spots) ({ spots } = data as { spots: DiskSpot[] });
            for (const o of data.owners) owners[o.hit].push(o);
            inFiles.push(...data.matches);
            show({
              failed: data.failed,
              unread: data.unread,
              capped: data.capped,
              ...((done ||
                data.spots?.length ||
                data.owners.length ||
                data.matches.length) && { rows: rows() }),
              ...(done && { status: 'done' }),
            });
          }
        });
      } catch {
        show({ status: 'failed' });
      } finally {
        if (active()) running.current.delete(key);
      }
    },
    [getDiskManager, imageOf, withSession]
  );

  return { contents, findContent, cancelContent, forgetContent };
}
