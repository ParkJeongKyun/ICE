/** @vitest-environment jsdom */
/** 이미지 내용 검색: 중단한 뒤 이어서 해도 한 번에 한 것과 같음 */
import { act, renderHook, waitFor } from '@testing-library/react';
import { expect, it } from 'vitest';
import type { DiskImage } from '@/contexts/DiskContext/DiskContext';
import { useDiskContent } from '@/hooks/useDiskContent';
import type { WorkerManager } from '@/utils/WorkerManager';

const STEPS = 5;
const image = { key: 'k', info: { session: 1, size: 100 } } as DiskImage;
const what = { query: 'a', id: 'text:a', patterns: [{}] as never };

/** 다섯 번에 나눠 하나씩 찾는 가짜 워커 (stopAt번째에서 멈춤) */
function setup() {
  const state = {
    asked: 0,
    found: 0,
    stop: -1,
    fail: -1,
    stopLocating: false,
    onStop: () => undefined,
  };
  const manager = {
    execute: async (type: string, req: Record<string, never>) => {
      if (type === 'DISK_FIND') {
        const at = req.from[0] as number;
        if (state.asked === state.fail) {
          state.asked++;
          throw new Error('failed');
        }
        if (state.asked++ === state.stop) state.onStop();
        return {
          data: {
            matches: [{ index: at * 10 }],
            next: at + 1 < STEPS ? [at + 1] : undefined,
            damaged: 1,
          },
        };
      }
      // 자리의 쓰임은 첫 번에, 어느 파일인지는 다음 번에
      const offsets = req.offsets as number[] | null;
      if (offsets) {
        state.found = offsets.length;
        return {
          data: {
            done: false,
            spots: offsets.map(() => ({ partition: 0, use: 'used' })),
            owners: [],
            matches: [],
            failed: 0,
            unread: 0,
            capped: false,
          },
        };
      }
      if (state.stopLocating) state.onStop();
      return {
        data: {
          done: true,
          owners: Array.from({ length: state.found }, (_, hit) => ({
            hit,
            partition: 0,
            entry: { path: `/${hit}` },
            offset: 0,
            rank: 0,
          })),
          matches: req.patterns
            ? [{ match: { index: 7 }, partition: 0, entry: { path: '/z' } }]
            : [],
          failed: 0,
          unread: 0,
          capped: false,
        },
      };
    },
  } as unknown as WorkerManager;
  const hook = renderHook(() =>
    useDiskContent(
      () => manager,
      () => image,
      (img, run) => run(img.info!)
    )
  );
  const now = () => hook.result.current.contents.k;
  const places = () => now().rows.map((r) => [r.disk, r.spot?.use, !!r.owner]);
  return { state, hook, now, places };
}

it.each(['취소', '실패'])('%s한 뒤 이어서', async (how) => {
  const whole = setup();
  await act(() => whole.hook.result.current.findContent('k', what));
  expect(whole.now().status).toBe('done');
  expect(whole.now().rows).toHaveLength(STEPS + 1);

  const cut = setup();
  if (how === '취소') {
    cut.state.stop = 2;
    cut.state.onStop = () =>
      void cut.hook.result.current.cancelContent('k') as undefined;
  } else cut.state.fail = 2;
  await act(() => cut.hook.result.current.findContent('k', what));
  await waitFor(() =>
    expect(cut.now().status).toBe(how === '취소' ? 'cancelled' : 'failed')
  );
  expect(cut.now().rows).toHaveLength(2);
  expect(cut.now().next).toEqual([2]);
  await act(() => cut.hook.result.current.findContent('k', what, cut.now()));
  expect(cut.now().status).toBe('done');
  expect(cut.places()).toEqual(whole.places());
  expect(cut.now().damaged).toBe(whole.now().damaged);
});

it('어느 파일인지 찾다가 취소한 것도 이어서 하면 모두 알아냄', async () => {
  const { state, hook, now, places } = setup();
  state.stopLocating = true;
  state.onStop = () => void hook.result.current.cancelContent('k') as undefined;
  await act(() =>
    hook.result.current.findContent('k', what, {
      ...what,
      status: 'cancelled',
      percent: 0,
      rows: Array.from({ length: 1000 }, (_, i) => ({
        match: { index: i } as never,
        disk: i,
      })),
      next: [4],
      damaged: 0,
      failed: 0,
      unread: 0,
      capped: false,
    })
  );
  expect(now().status).toBe('cancelled');
  expect(places().every(([, use, owner]) => use === 'used' && !owner)).toBe(
    true
  );
  state.stopLocating = false;
  await act(() => hook.result.current.findContent('k', what, now()));
  expect(now().status).toBe('done');
  const inDisk = places().filter(([disk]) => disk !== undefined);
  expect(inDisk.length).toBeGreaterThanOrEqual(1000);
  expect(inDisk.every(([, , owner]) => owner)).toBe(true);
});
