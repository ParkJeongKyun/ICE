import React, { useCallback, useEffect, useRef, useState } from 'react';

const NONE: ReadonlySet<number> = new Set();

/**
 * 표에서 여러 줄 고르기: 누르면 그 줄만, Ctrl(⌘)+누르기로 하나씩 더, Shift+누르기로 이어서
 * resetKey가 바뀌면 풀림 (같은 번호의 다른 항목이 골라져 있지 않게)
 */
export function useRowSelection(resetKey: string) {
  const [selected, setSelected] = useState(NONE);
  // Shift로 이어 고를 때의 시작 줄
  const anchor = useRef(0);
  useEffect(() => {
    setSelected(NONE);
    anchor.current = 0;
  }, [resetKey]);

  const toggleRow = useCallback((i: number) => {
    anchor.current = i;
    setSelected((prev) => {
      const next = new Set(prev);
      if (!next.delete(i)) next.add(i);
      return next;
    });
  }, []);

  const clickRow = useCallback(
    (i: number, e: React.MouseEvent) => {
      if (e.shiftKey) {
        const [from, to] = [anchor.current, i].sort((a, b) => a - b);
        setSelected(
          new Set(Array.from({ length: to - from + 1 }, (_, n) => from + n))
        );
      } else if (e.ctrlKey || e.metaKey) toggleRow(i);
      else {
        anchor.current = i;
        setSelected(new Set([i]));
      }
    },
    [toggleRow]
  );

  const clearRows = useCallback(() => setSelected(NONE), []);

  return { selected, clickRow, toggleRow, clearRows };
}

/** Shift+누르기가 글자를 고르지 않게 */
export const keepText = (e: React.MouseEvent) => {
  if (e.shiftKey) e.preventDefault();
};
