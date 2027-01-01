// @vitest-environment jsdom
/**
 * 탐색기 트리: 보여 달라고 한 항목이 '더 보기' 뒤에 있으면 그 항목과 위 폴더들까지 펼쳐 보임
 * (탐색기 상태는 고정된 가짜 값, 폴더 /A 안에 하위 폴더 350개)
 */
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';

const { KEY, placeKey, folders, state, none } = vi.hoisted(() => {
  const KEY = 'img';
  const placeKey = (p: { imageKey: string; partition: number; path: string }) =>
    `${p.imageKey}|${p.partition}|${p.path}`;
  const dir = (path: string) => ({
    name: path.split('/').pop()!,
    path,
    dir: true,
    size: 0,
  });
  const subfolders = Array.from({ length: 350 }, (_, i) =>
    dir(`/A/F${String(i).padStart(3, '0')}`)
  );
  const folders = {
    [`${KEY}|1|/`]: [dir('/A')],
    [`${KEY}|1|/A`]: subfolders,
    [`${KEY}|1|/A/F340`]: [
      { name: 'x.txt', path: '/A/F340/x.txt', dir: false, size: 1 },
    ],
  };
  const revealed = { imageKey: KEY, partition: 1, path: '/A/F340/x.txt' };
  // 테스트마다 바꾸는 값 (보여 달라고 한 자리)
  const state: { revealed: typeof revealed | null } = { revealed };
  // 실제처럼 그릴 때마다 같은 함수
  const none = () => undefined;
  return { KEY, placeKey, folders, revealed, state, none };
});

vi.mock('@/contexts/CenterViewContext/CenterViewContext', () => ({
  useCenterView: () => ({ upper: null }),
}));
vi.mock('@/contexts/DiskContext/DiskContext', () => ({
  placeKey,
  usePartitionName: () => () => 'C · FAT32',
  useAlsoText: () => () => 'alsoFs',
  useShownPartitionName: () => () => 'C · FAT32',
  isSourceOf: () => false,
  useDisk: () => ({
    images: [
      {
        key: KEY,
        file: new File([], 'disk.img'),
        segments: [],
        info: {
          session: 1,
          table: 'mbr',
          format: 'raw',
          size: 1,
          notes: ['gptBackup'],
          partitions: [
            {
              index: 1,
              start: 0,
              size: 1,
              type: '0x0C',
              fs: 'fat32',
              also: 'ext',
            },
          ],
        },
      },
    ],
    folders,
    expanded: new Set(Object.keys(folders)),
    revealed: state.revealed,
    selected: null,
    busy: false,
    imageFor: () => undefined,
    files: [],
    showFile: vi.fn(),
    openFiles: vi.fn(),
    removeFile: vi.fn(),
    toggle: vi.fn(),
    collapseAll: vi.fn(),
    openFile: vi.fn(),
    download: vi.fn(),
    removeImage: vi.fn(),
    outerOf: none,
    insideOf: none,
    openInside: vi.fn(),
    addSegments: vi.fn(),
    select: vi.fn(),
  }),
}));
vi.mock('@/contexts/TabDataContext/TabDataContext', () => ({
  useTab: () => ({
    activeData: undefined,
    tabData: {},

    closeTabs: vi.fn(),
  }),
  useCollapseState: () => ({ collapseStates: {}, setCollapseOpen: vi.fn() }),
}));
vi.mock('@/contexts/ProcessContext/ProcessContext', () => ({
  useProcess: () => ({ isProcessing: false }),
}));
vi.mock('@/contexts/ConfigContext/ConfigContext', () => ({
  useConfig: () => ({ config: { ui: { dateFormat: 'ISO' } } }),
}));
vi.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}));

import DiskTree from '@/components/DiskTree/DiskTree';

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn();
});

describe('DiskTree', () => {
  it('파티션 표가 망가졌거나 다른 파일시스템이 겹쳐 있으면 알림', () => {
    render(<DiskTree />);
    expect(screen.getByText('partitionNotes.gptBackup')).toBeTruthy();
    expect(screen.getByText('alsoFs')).toBeTruthy();
  });

  it("보여 달라고 한 파일의 상위 폴더가 '더 보기' 뒤에 있어도 펼쳐서 스크롤", async () => {
    render(<DiskTree />);
    await waitFor(() =>
      expect(screen.getByRole('treeitem', { name: 'x.txt' })).toBeTruthy()
    );
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  });

  it('이미지 줄을 접어 둔 채 파티션(루트)을 보여 달라고 해도 펼쳐서 스크롤', async () => {
    state.revealed = null;
    const view = render(<DiskTree />);
    // 이미지 줄을 접음 → 파티션 줄이 사라짐
    const row = screen.getByRole('treeitem', { name: 'disk.img' });
    fireEvent.click(row);
    fireEvent.keyDown(row, { key: 'ArrowLeft' });
    expect(screen.queryByRole('treeitem', { name: 'C · FAT32' })).toBeNull();

    vi.mocked(Element.prototype.scrollIntoView).mockClear();
    state.revealed = { imageKey: KEY, partition: 1, path: '/' };
    view.rerender(<DiskTree />);
    await waitFor(() =>
      expect(screen.getByRole('treeitem', { name: 'C · FAT32' })).toBeTruthy()
    );
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  });
});
