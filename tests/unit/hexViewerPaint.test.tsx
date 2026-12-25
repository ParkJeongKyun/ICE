// @vitest-environment jsdom
/** 헥스 뷰어의 그림: 탭을 바꾼 뒤 읽지 못하는 파일의 자리에 앞 탭의 바이트가 남지 않음 */
import { act, render, screen } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({ worker: null as unknown }));
vi.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
vi.mock('@/contexts/WorkerContext/WorkerContext', () => ({
  useWorker: () => ({ chunkWorker: state.worker }),
}));

import HexViewer from '@/components/HexViewer/HexViewer';
import { HexViewerCacheProvider } from '@/contexts/HexViewerCacheContext/HexViewerCacheContext';
import {
  TabDataProvider,
  useTab,
} from '@/contexts/TabDataContext/TabDataContext';

/** 그림 대신 그린 글자를 모으는 canvas */
type Painted = HTMLCanvasElement & { texts: string[] };
beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
    function (this: HTMLCanvasElement) {
      const canvas = this as Painted;
      const skip = () => {};
      return {
        setTransform: skip,
        save: skip,
        restore: skip,
        scale: skip,
        fillRect: (x: number, y: number) => {
          if (!x && !y) canvas.texts = [];
        },
        fillText: (text: string) => (canvas.texts ??= []).push(text),
        drawImage: (from: Painted) => (canvas.texts = [...from.texts]),
      } as never;
    } as never
  );
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(private changed: (e: object[]) => void) {}
      observe() {
        this.changed([{ contentRect: { width: 900, height: 300 } }]);
      }
      disconnect() {}
    }
  );
});

const wait = (ms: number) =>
  act(() => new Promise<void>((r) => setTimeout(r, ms)));

it('읽지 못하는 파일의 탭으로 바꾸면 빈칸 (앞 파일의 바이트가 아님)', async () => {
  const listeners = new Set<(e: { data: unknown }) => void>();
  let toWorker: (e: { data: unknown }) => void = () => {};
  vi.stubGlobal('self', {
    addEventListener: (type: string, f: typeof toWorker) => {
      if (type === 'message') toWorker = f;
    },
    postMessage: (data: unknown) => listeners.forEach((f) => f({ data })),
  });
  await import('@/workers/chunk.worker');
  state.worker = {
    addEventListener: (_: string, f: typeof toWorker) => listeners.add(f),
    removeEventListener: (_: string, f: typeof toWorker) => listeners.delete(f),
    postMessage: (data: unknown) => toWorker({ data }),
  };

  const tab = (name: string, value: number | null) => ({
    window: { label: name, contents: <HexViewer /> },
    file: {
      name,
      size: 4096,
      lastModified: 1,
      slice: (from: number, to: number) => ({
        arrayBuffer: async () => {
          if (value === null) throw new Error('NotReadableError');
          return new Uint8Array(to - from).fill(value).buffer;
        },
      }),
    },
  });
  let tabs!: ReturnType<typeof useTab>;
  const View = () => {
    tabs = useTab();
    return <>{tabs.activeData?.window.contents}</>;
  };
  render(
    <TabDataProvider>
      <HexViewerCacheProvider>
        <View />
      </HexViewerCacheProvider>
    </TabDataProvider>
  );
  act(() => {
    tabs.setTabData({ a: tab('a', 0xaa), b: tab('b', null) } as never);
    tabs.setActiveKey('a' as never);
  });
  await wait(400);
  const shown = () => (screen.getByTestId('hex-canvas') as Painted).texts;
  expect(shown()).toContain('AA');

  act(() => tabs.setActiveKey('b' as never));
  await wait(400);
  expect(shown()).toContain('00000000');
  expect(shown()).not.toContain('AA');
});
