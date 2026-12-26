// @vitest-environment jsdom
/** 검색: 실패를 '없음'으로 보이지 않음, 같은 검색어의 Enter는 다음 결과로 */
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, expect, it, vi } from 'vitest';

const { execute, tab, refs, manager, scrolled } = vi.hoisted(() => {
  const execute = vi.fn();
  const scrolled: number[] = [];
  const activeData: { file?: File } = {};
  return {
    execute,
    scrolled,
    manager: { analysisManager: { execute } },
    tab: { activeKey: 'k', activeData, tabData: { k: activeData } },
    refs: {
      hexViewerRef: {
        current: { scrollToIndex: (at: number) => scrolled.push(at) },
      },
    },
  };
});
vi.mock('next-intl', () => {
  const t = (key: string, values?: { current?: number }) =>
    values?.current ? `${key} ${values.current}` : key;
  return { useTranslations: () => t };
});
vi.mock('@/contexts/TabDataContext/TabDataContext', () => ({
  useTab: () => tab,
}));
vi.mock('@/contexts/RefContext/RefContext', () => ({ useRefs: () => refs }));
vi.mock('@/contexts/ProcessContext/ProcessContext', () => ({
  useProcess: () => ({ isAnalysisProcessing: false }),
}));
vi.mock('@/contexts/WorkerContext/WorkerContext', () => ({
  useWorker: () => manager,
}));
vi.mock('@/components/common/Collapse/Collapse', () => ({
  default: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));
vi.mock('@/components/common/Tooltip/Tooltip', () => ({
  default: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));
vi.mock('@/contexts/ConfigContext/ConfigContext', () => ({
  useConfig: () => ({ config: { ui: { numberBase: 'hexadecimal' } } }),
}));

import Searcher from '@/components/Searcher/Searcher';

afterEach(cleanup);

const match = (index: number) => ({
  index,
  length: 2,
  encoding: 'UTF-8',
  bytes: new TextEncoder().encode('MZ'),
  at: 0,
});
const press = (init: object = {}) =>
  act(async () => {
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter', ...init });
  });

it('실패하면 없다고 하지 않고, 다시 누르면 다시 찾음', async () => {
  Element.prototype.scrollIntoView = () => undefined;
  tab.activeData.file = new File(['MZ__MZ'], 'a.bin');
  execute
    .mockRejectedValueOnce(new Error('SEARCH_TIMEOUT'))
    .mockResolvedValueOnce({ data: { matches: [match(0), match(4)] } })
    .mockResolvedValueOnce({ data: { matches: [] } });
  render(<Searcher />);
  const input = screen.getByRole('textbox');
  fireEvent.change(input, { target: { value: 'MZ' } });
  await press();
  expect(screen.queryByRole('status')).toBeNull();
  await press();
  expect(execute).toHaveBeenCalledTimes(2);
  expect(screen.getByRole('status').textContent).toBe('count 1');

  // 같은 검색어면 엔진을 다시 부르지 않고 다음·이전 결과로 (끝에서 처음으로)
  await press();
  await press();
  await press({ shiftKey: true });
  expect(scrolled).toEqual([0, 4, 0, 4]);
  expect(execute).toHaveBeenCalledTimes(2);

  fireEvent.change(input, { target: { value: '없음' } });
  await press();
  expect(screen.getByRole('status').textContent).toBe('none');
});

it('잘못 쓴 헥스는 이유를 보이고 찾지 않음', async () => {
  execute.mockClear();
  render(<Searcher />);
  await act(async () => void fireEvent.mouseDown(screen.getByRole('combobox')));
  fireEvent.click(
    // (jsdom은 popover를 숨긴 것으로 봄)
    screen.getByRole('option', { name: 'hexOption', hidden: true })
  );
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'ABC' } });
  expect(screen.getByText('oddDigits')).toBeTruthy();
  await press();
  expect(execute).not.toHaveBeenCalled();
});
