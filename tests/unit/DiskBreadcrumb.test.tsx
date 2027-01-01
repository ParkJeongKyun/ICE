// @vitest-environment jsdom
/**
 * 탭 위 줄: 탐색기에 없는 디스크 이미지면 '안의 파일 보기' 단추
 * (이미지 안에서 꺼낸 디스크 이미지는 자동으로 넣지 않으므로 경로 끝에 단추)
 */
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  activeData: {} as Record<string, unknown>,
  autoAdd: true,
  handled: false,
  inExplorer: false,
  addImage: vi.fn(),
}));

vi.mock('@/contexts/TabDataContext/TabDataContext', () => ({
  useTab: () => ({ activeData: state.activeData }),
}));
vi.mock('@/contexts/DiskContext/DiskContext', () => ({
  usePartitionName: () => () => 'C · FAT32',
  useShownPartitionName: () => () => 'C · FAT32',
  useCrumbs: () => (place: { path: string }, label: string) => [
    { label, place },
  ],
  useDisk: () => ({
    reveal: vi.fn(),
    addImage: state.addImage,
    imageFor: () => (state.inExplorer ? { key: 'k' } : undefined),
    insideOf: () => undefined,
    autoAdd: state.autoAdd,
    autoHandled: () => state.handled,
  }),
}));
vi.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}));

import DiskBreadcrumb from '@/components/DiskBreadcrumb/DiskBreadcrumb';

// E01 머리 표시로 시작하는 파일 (디스크 이미지로 보임)
const e01 = new File(
  [new Uint8Array([0x45, 0x56, 0x46, 0x09, 0x0d, 0x0a, 0xff, 0x00])],
  'inner.E01'
);
const source = {
  imageKey: 'outer',
  imageName: 'usb.dd',
  partition: 1,
  partitionInfo: { index: 1, start: 0, size: 1, type: '0x0C', fs: 'fat32' },
  entry: { name: 'inner.E01', path: '/case/inner.E01', dir: false, size: 8 },
};

beforeEach(() => {
  // jsdom에는 없음 (경로 줄이 넘칠 때 끝으로 스크롤하는 데 씀)
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    }
  );
  state.autoAdd = true;
  state.handled = false;
  state.inExplorer = false;
  state.addImage.mockClear();
});

describe('DiskBreadcrumb', () => {
  it('이미지 안에서 꺼낸 디스크 이미지는 경로 끝에 추가 단추 (자동 추가가 켜져 있어도)', async () => {
    state.activeData = { file: e01, diskSource: source };
    render(<DiskBreadcrumb />);
    expect(screen.getByRole('navigation', { name: source.entry.path }));
    fireEvent.click(await screen.findByRole('button', { name: 'open' }));
    expect(state.addImage).toHaveBeenCalledWith(e01);
  });

  it('탐색기에 이미 넣었으면 단추 없음', async () => {
    state.activeData = { file: e01, diskSource: source };
    state.inExplorer = true;
    render(<DiskBreadcrumb />);
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.queryByRole('button', { name: 'open' })).toBeNull();
  });

  it('직접 연 디스크 이미지는 자동 추가가 살펴보기 전까지 줄을 띄우지 않음', async () => {
    state.activeData = { file: e01 };
    const { rerender } = render(<DiskBreadcrumb />);
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.queryByRole('navigation')).toBeNull();
    // 살펴봤는데 탐색기에 없음 (닫았거나 열지 못함) → 단추
    state.handled = true;
    rerender(<DiskBreadcrumb />);
    expect(
      await screen.findByRole('navigation', { name: 'detected' })
    ).toBeTruthy();
  });
});
