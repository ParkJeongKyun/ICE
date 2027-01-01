// @vitest-environment jsdom
/** 파일 목록: 목록이 바뀌거나 낮아져도 고른 줄이 다른 파일이 되거나 사라지지 않음 */
import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
} from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { beforeEach, expect, it, vi } from 'vitest';
import ko from '@/locales/ko/translation.json';

const state = vi.hoisted(() => ({
  folders: {} as Record<string, unknown[]>,
  exported: [] as string[],
  fs: 'fat32',
}));
vi.mock('@/contexts/DiskContext/DiskContext', () => ({
  placeKey: (p: { path: string }) => p.path,
  isSourceOf: () => false,
  usePartitionName: () => () => '',
  useShownPartitionName: () => () => '',
  useCrumbs: () => (place: { path: string }, label: string) => [
    { label, place },
  ],
  useDisk: () => ({
    outerOf: () => undefined,
    images: [
      {
        key: 'k',
        file: new File([], 'd.img'),
        info: { session: 1, partitions: [{ index: 1, fs: state.fs }] },
      },
    ],
    folders: state.folders,
    losts: {},
    selected: { imageKey: 'k', partition: 1, path: '/' },
  }),
}));
vi.mock('@/contexts/CenterViewContext/CenterViewContext', () => ({
  useCenterView: () => ({ upper: 'files' }),
}));
vi.mock('@/contexts/TabDataContext/TabDataContext', () => ({
  useTab: () => ({}),
}));
vi.mock('@/contexts/ConfigContext/ConfigContext', () => ({
  useConfig: () => ({ config: { ui: { dateFormat: 'ISO', timeZone: 'utc' } } }),
}));
vi.mock('@/components/DiskNav/DiskNav', () => ({ default: () => null }));
vi.mock('@/components/DiskFileList/LostFolders', () => ({
  default: () => null,
  LostButton: () => <button>찾기 단추</button>,
}));
vi.mock('@/hooks/useExportFiles', () => ({
  useExportFiles: () => ({
    start: (prepare: () => void) => prepare(),
    picked: (rows: { entry: { name: string } }[]) => {
      state.exported = rows.map((r) => r.entry.name);
    },
  }),
}));

import DiskFileList from '@/components/DiskFileList/DiskFileList';
import { useFollowRow, useVirtualRows } from '@/hooks/useVirtualRows';

let resize = () => {};
beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(changed: () => void) {
        resize = changed;
      }
      observe() {}
      disconnect() {}
    }
  );
});

it('지워진 폴더를 찾아 줄이 밀리면 고른 것을 풂 (다른 파일을 내보내지 않게)', () => {
  const file = (name: string, dir = false) => ({
    name,
    path: `/${name}`,
    dir,
    size: 3,
  });
  const files = [file('a.txt'), file('evidence.doc'), file('z.txt')];
  const ui = () => (
    <NextIntlClientProvider locale="ko" messages={ko} timeZone="UTC">
      <DiskFileList />
    </NextIntlClientProvider>
  );
  const chosen = () =>
    screen
      .getAllByRole('row')
      .filter((r) => r.getAttribute('aria-selected') === 'true')
      .map((r) => r.getAttribute('aria-label'));

  state.folders = { '/': files };
  const { rerender } = render(ui());
  fireEvent.click(screen.getByText('evidence.doc'));
  fireEvent.click(screen.getByLabelText(ko.diskExplorer.exportChosen));
  expect(state.exported).toEqual(['evidence.doc']);

  state.folders = { '/': [file('$OrphanFiles', true), ...files] };
  rerender(ui());
  expect(chosen()).toEqual([]);
  expect(screen.queryByLabelText(ko.diskExplorer.exportChosen)).toBeNull();
});

it('맨 위 폴더에 시스템이 만든 것만 있으면 포맷했을 수 있다고, 지워진 파일을 찾지 않는 파일시스템은 그렇다고 알림', () => {
  const entry = (name: string) => ({ name, path: `/${name}`, size: 0 });
  const d = ko.diskExplorer;
  const shown = (fs: string, names: string[]) => {
    state.fs = fs;
    state.folders = { '/': names.map(entry) };
    const { unmount } = render(
      <NextIntlClientProvider locale="ko" messages={ko} timeZone="UTC">
        <DiskFileList />
      </NextIntlClientProvider>
    );
    const notes = [
      d.lostAbout,
      d.formattedNtfs,
      d.noDeleted.replace('{fs}', 'APFS'),
    ].map((text) => !!screen.queryByText(text, { exact: false }));
    const buttons = screen.queryAllByText('찾기 단추').length;
    unmount();
    return [...notes, buttons];
  };
  const system = ['System Volume Information'];
  expect(shown('fat32', system)).toEqual([true, false, false, 1]);
  expect(shown('exfat', [])).toEqual([true, false, false, 1]);
  expect(shown('fat32', [...system, 'a.txt'])).toEqual([
    false,
    false,
    false,
    1,
  ]);
  expect(shown('ntfs', ['$MFT', '$RECYCLE.BIN', ...system])).toEqual([
    false,
    true,
    false,
    0,
  ]);
  expect(shown('ntfs', ['$MFT', 'Users'])).toEqual([false, false, false, 0]);
  expect(shown('apfs', ['a.txt'])).toEqual([false, false, true, 0]);
  expect(shown('ext4', ['lost+found'])).toEqual([false, false, false, 0]);
  state.fs = 'fat32';
});

const ROW = 26;
const grid = (clientHeight: number) =>
  ({ scrollTop: 0, clientHeight, focus() {} }) as HTMLDivElement;
const rowsOf = (count = 1000) =>
  renderHook(
    ({ visible, list }: { visible: boolean; list?: string[] }) => {
      const rows = useVirtualRows({
        count,
        rowHeight: ROW,
        headHeight: ROW,
        resetKey: 'k',
        visible,
      });
      useFollowRow(rows, list ?? [], (id) => id);
      return rows;
    },
    {
      initialProps: { visible: false } as { visible: boolean; list?: string[] },
    }
  );
const shows = (g: HTMLDivElement, row: number) => {
  const bottom = ROW + (row + 1) * ROW - g.scrollTop;
  return bottom >= 2 * ROW && bottom <= g.clientHeight;
};

it('목록이 낮아지거나, 숨겼다가 낮게 다시 나와도 고른 줄이 보임', () => {
  const { result, rerender } = rowsOf();
  const put = (g: HTMLDivElement) => {
    result.current.gridRef.current = g;
    return g;
  };
  let g = put(grid(800));
  rerender({ visible: true });
  act(() => result.current.pick(28));
  for (const height of [500, 200, 400, 800]) {
    Object.assign(g, { clientHeight: height });
    act(() => resize());
    expect(shows(g, 28)).toBe(true);
  }
  g = put(grid(800));
  rerender({ visible: false });
  act(() =>
    result.current.onScroll({
      currentTarget: { scrollTop: 0 },
    } as React.UIEvent<HTMLElement>)
  );
  rerender({ visible: true });
  // 헥스만 보다가 나란히
  rerender({ visible: false });
  g = put(grid(240));
  rerender({ visible: true });
  expect(shows(g, 28)).toBe(true);
});

it('찾는 중에 순서가 바뀌면 고른 항목을 따라가고, 고르지 않았으면 맨 위 그대로', () => {
  for (const picked of [true, false]) {
    const { result, rerender } = rowsOf(3);
    result.current.gridRef.current = grid(800);
    rerender({ visible: true, list: ['c', 'a', 'b'] });
    if (picked) act(() => result.current.pick(0));
    rerender({ visible: true, list: ['a', 'b', 'c'] });
    expect(result.current.cursor).toBe(picked ? 2 : 0);
  }
});
