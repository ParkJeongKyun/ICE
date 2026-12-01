// @vitest-environment jsdom
/**
 * 아래 끝을 끌어 높이 바꾸기: 끈 높이만 기억하고, 누르기만 하면 정해 둔 높이를 덮어쓰지 않음
 * (파일 목록은 항목이 적으면 줄여 그리므로, 그때 보이는 높이가 저장되면 다음에 열 때 작아짐)
 */
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import type React from 'react';
import { useResizableHeight } from '@/hooks/useResizableHeight';

const KEY = 'test_height';

/** 지금 보이는 높이가 shown인 칸 */
const box = (shown: number) =>
  ({
    getBoundingClientRect: () => ({ height: shown }),
  }) as HTMLElement;
const press = (y: number) =>
  ({ clientY: y, preventDefault: () => {} }) as React.PointerEvent;
const pointer = (type: string, y = 0) =>
  window.dispatchEvent(Object.assign(new Event(type), { clientY: y }));

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(KEY, '400');
  Object.defineProperty(window, 'innerHeight', {
    value: 1000,
    configurable: true,
  });
});

describe('useResizableHeight', () => {
  it('누르기만 하고 놓으면 기억한 높이를 바꾸지 않음', () => {
    const { result } = renderHook(() => useResizableHeight(KEY, 80, 240));
    expect(result.current.height).toBe(400);
    act(() => result.current.startResize(press(100), box(88)));
    act(() => pointer('pointerup'));
    expect(localStorage.getItem(KEY)).toBe('400');
    expect(result.current.height).toBe(400);
  });

  it('끌면 끈 만큼 바꾸고 기억함', () => {
    const { result } = renderHook(() => useResizableHeight(KEY, 80, 240));
    act(() => result.current.startResize(press(100), box(400)));
    act(() => pointer('pointermove', 150));
    act(() => pointer('pointerup'));
    expect(result.current.height).toBe(450);
    expect(localStorage.getItem(KEY)).toBe('450');
  });
});
