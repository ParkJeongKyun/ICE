// @vitest-environment jsdom
/** 헥스 뷰어: 늦게 끝난 읽기가 다른 파일이나 다른 선택의 내용으로 보이지 않음 */
import { act, renderHook } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  file: null as unknown as File,
  worker: null as unknown,
  selection: null as unknown,
}));
vi.mock('@/contexts/TabDataContext/TabDataContext', () => ({
  useTab: () => ({ activeKey: 'k', activeData: { file: state.file } }),
  useSelection: () => state.selection,
}));
vi.mock('@/contexts/WorkerContext/WorkerContext', () => ({
  useWorker: () => ({ chunkWorker: state.worker }),
}));

import {
  CHUNK_SIZE,
  getLayoutConfig,
} from '@/components/HexViewer/hexViewerConstants';
import { useHexViewerSelection } from '@/components/HexViewer/hooks/useHexViewerSelection';
import { useHexViewerWorker } from '@/components/HexViewer/hooks/useHexViewerWorker';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** 읽는 데 시간이 걸리는 파일 (byte: 위치에 따른 내용, null이면 읽기 실패) */
const slowFile = (
  size: number,
  delay: (at: number) => number,
  byte: (at: number) => number | null
) =>
  ({
    size,
    slice: (from: number, to: number) => ({
      arrayBuffer: async () => {
        await wait(delay(from));
        const value = byte(from);
        if (value === null) throw new Error('gone');
        return new Uint8Array(to - from).fill(value).buffer;
      },
    }),
  }) as unknown as File;

afterEach(() => vi.unstubAllGlobals());

it('탭을 바꾼 뒤 늦게 온 앞 파일의 조각은 버림', async () => {
  // 진짜 워커 코드를 self만 바꿔 실행
  type Listener = (e: { data: unknown }) => void;
  let toWorker: Listener = () => undefined;
  const listeners = new Set<Listener>();
  vi.stubGlobal('self', {
    addEventListener: (type: string, f: Listener) => {
      if (type === 'message') toWorker = f;
    },
    postMessage: (data: unknown) => listeners.forEach((f) => f({ data })),
  });
  await import('@/workers/chunk.worker');
  state.worker = {
    addEventListener: (_: string, f: Listener) => listeners.add(f),
    removeEventListener: (_: string, f: Listener) => listeners.delete(f),
    postMessage: (data: unknown) => toWorker({ data }),
  };
  const size = 8 * CHUNK_SIZE;
  const first = slowFile(
    size,
    () => 30,
    () => 0xaa
  );
  const second = slowFile(
    size,
    () => 1,
    () => 0xbb
  );
  const cache = { current: new Map<number, Uint8Array>() };
  const requested = { current: new Set<number>() };
  state.file = first;
  const hook = renderHook(() =>
    useHexViewerWorker({
      chunkCacheRef: cache,
      requestedChunksRef: requested,
      onChunkLoaded: () => undefined,
      isInitialLoadingRef: { current: false },
      visibleRows: 40,
      checkCacheSize: () => undefined,
      bytesPerRow: 16,
    })
  );
  const row = (4 * CHUNK_SIZE) / 16;
  void hook.result.current.initializeWorker(row);
  state.file = second;
  hook.rerender();
  void hook.result.current.initializeWorker(0);
  await wait(80);
  expect([...cache.current.values()].every((b) => b[0] === 0xbb)).toBe(true);
  // 그 자리로 옮기면 지금 파일에서 다시 읽음
  hook.result.current.requestChunks(row, second, size, 40);
  await wait(30);
  expect(cache.current.get(4 * CHUNK_SIZE)?.[0]).toBe(0xbb);
});

it('늦게 끝난 앞 선택이나 읽기 실패가 지금 선택의 값으로 남지 않음', async () => {
  state.file = slowFile(
    1e6,
    (at) => (at === 100 ? 40 : 1),
    (at) => (at === 9000 ? null : at === 100 ? 1 : 2)
  );
  const hook = renderHook(() => {
    const [selectionStates, setSelectionStates] = useState<
      Record<string, { start: number; selectedBytes?: Uint8Array }>
    >({});
    state.selection = { selectionStates, setSelectionStates };
    const selection = useHexViewerSelection({
      firstRowRef: { current: 0 },
      fileSize: 1e6,
      rowCount: 1e5,
      pageRows: 20,
      layoutConfig: getLayoutConfig(1200, 16, 'hexadecimal', 1e6),
    });
    return { selection, now: selectionStates.k };
  });
  const pick = (at: number) =>
    act(() => hook.result.current.selection.setSelection(at, at));
  pick(100);
  pick(5000);
  await act(() => wait(80));
  expect(hook.result.current.now.start).toBe(5000);
  expect(hook.result.current.now.selectedBytes?.[0]).toBe(2);

  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  pick(9000);
  await act(() => wait(20));
  expect(hook.result.current.now.selectedBytes).toBeUndefined();
});
