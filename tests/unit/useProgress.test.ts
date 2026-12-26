// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { expect, it } from 'vitest';
import { useProgress } from '@/hooks/useProgress';
import eventBus from '@/types/eventBus';

const frame = () =>
  act(() => new Promise<void>((r) => requestAnimationFrame(() => r())));

it('100%와 끝남이 함께 와도 다음 일이 100%에서 시작하지 않음', async () => {
  const { result } = renderHook(() => useProgress());
  eventBus.emit('hashProgress', { done: 299, total: 300 });
  await frame();
  // 다 끝나기 전에는 100이 아님
  expect(result.current).toBe(99);
  eventBus.emit('hashProgress', { done: 300, total: 300 });
  eventBus.emit('hashProgress', null);
  await frame();
  expect(result.current).toBe(0);
});

it('해시와 검색이 함께 돌면 양을 합침', async () => {
  const { result } = renderHook(() => useProgress());
  eventBus.emit('hashProgress', { done: 100, total: 100 });
  eventBus.emit('analysisProgress', { done: 0, total: 300 });
  await frame();
  expect(result.current).toBe(25);
});
