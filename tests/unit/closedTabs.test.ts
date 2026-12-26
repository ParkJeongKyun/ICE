/** 닫은 탭의 기억: 믿을 수 있는 분석만 다시 쓰고, 이미지 안의 파일은 기록이 똑같을 때만 */
import { expect, it } from 'vitest';
import type { DiskSource, TabData } from '@/types';
import { ClosedTabs, MAX_KEPT } from '@/utils/closedTabs';

type Tab = TabData[string];
const tab = (extra: Partial<Tab> = {}) =>
  ({
    file: new File(['a'], 'a.jpg'),
    fileInfo: { name: 'a.jpg' },
    exifInfo: { tag: 1 },
    analysis: 'done',
    ...extra,
  }) as unknown as Tab;
const source = (path: string, extra = {}, imageKey = 'k') =>
  ({
    imageKey,
    partition: 1,
    entry: { path, size: 10, id: '5', ...extra },
  }) as unknown as DiskSource;

it('직접 연 파일은 그 파일로만 찾고, 분석과 보던 자리를 돌려줌', () => {
  const closed = new ClosedTabs();
  const t = tab();
  closed.keep(t, { offset: 320, collapse: { a: false } });
  expect(closed.find(t.file)).toMatchObject({
    offset: 320,
    collapse: { a: false },
    analysis: { exifInfo: { tag: 1 }, analysis: 'done' },
  });
  // 이름이 같아도 다른 파일
  expect(closed.find(new File(['a'], 'a.jpg'))).toBeUndefined();
});

it('실패했거나 엔진이 없어 건너뛴 분석은 자리만 기억', () => {
  for (const analysis of ['failed', 'loading', undefined] as const) {
    const closed = new ClosedTabs();
    const t = tab({ analysis });
    closed.keep(t, { offset: 16 });
    expect(closed.find(t.file)?.offset).toBe(16);
    expect(closed.find(t.file)?.analysis).toBeUndefined();
  }
});

it('이미지 안의 파일은 기록이 똑같을 때만, 내용은 붙들지 않음', () => {
  const closed = new ClosedTabs();
  closed.keep(tab({ diskSource: source('/a') }), { offset: 0 });
  const file = new File([], 'a');
  const kept = closed.find(file, source('/a'));
  expect(kept?.analysis?.analysis).toBe('done');
  expect(
    JSON.stringify(Object.keys({ ...kept, ...kept?.analysis }))
  ).not.toMatch(/"file"/);
  // 같은 경로에 다른 파일, 잘린 것으로 다시 읽힘, 다른 이미지
  expect(closed.find(file, source('/a', { id: '6' }))).toBeUndefined();
  expect(closed.find(file, source('/a', { truncated: true }))).toBeUndefined();
  expect(closed.find(file, source('/a', {}, 'k2'))).toBeUndefined();
});

it('이미지를 빼면 그 이미지의 것만 잊고, 정한 수를 넘으면 오래된 것부터 잊음', () => {
  const closed = new ClosedTabs();
  const file = new File([], 'a');
  const keep = (path: string, imageKey: string) =>
    closed.keep(tab({ diskSource: source(path, {}, imageKey) }), { offset: 0 });
  keep('/a', 'k');
  keep('/a', 'k2');
  closed.forgetImage('k');
  expect(closed.find(file, source('/a'))).toBeUndefined();
  expect(closed.find(file, source('/a', {}, 'k2'))).toBeDefined();
  for (let i = 0; i < MAX_KEPT; i++) keep(`/f${i}`, 'k');
  expect(closed.find(file, source('/a', {}, 'k2'))).toBeUndefined();
  expect(closed.find(file, source('/f0'))).toBeDefined();
});
