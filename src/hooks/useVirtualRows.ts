import React, { useEffect, useRef, useState } from 'react';

// 보이는 줄 위아래로 더 그려 두는 줄 수 (빠르게 스크롤해도 빈칸이 안 보이게)
const OVERSCAN = 10;

/**
 * 줄 높이가 같은 표에서 보이는 줄만 그리기, 키보드로 줄 고르기 (파일 목록, 전체 찾기)
 * resetKey가 바뀌면 맨 위로 (같은 번호의 다른 항목이 골라져 있지 않게)
 */
export function useVirtualRows({
  count,
  rowHeight,
  headHeight,
  resetKey,
  visible,
}: {
  count: number;
  rowHeight: number;
  /** 위에 붙어 있는 열 머리 줄의 높이 */
  headHeight: number;
  resetKey: string;
  visible: boolean;
}) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [cursor, setCursor] = useState(0);
  const cursorRef = useRef(cursor);
  cursorRef.current = cursor;
  const [scrollTop, setScrollTop] = useState(0);
  const [viewHeight, setViewHeight] = useState(0);

  useEffect(() => setCursor(0), [resetKey]);
  // 가렸다 다시 보이면 보던 자리로
  const seen = useRef({ resetKey, top: 0 });

  // 표가 새로 그려질 때마다(다른 내용, 숨겼다 다시 보임) 스크롤이 맨 위에서 시작하므로 다시 맞춤
  // 보이는 높이도 이때부터 다시 지켜봄
  useEffect(() => {
    const grid = gridRef.current;
    if (!visible || !grid) return;
    if (seen.current.resetKey !== resetKey) seen.current = { resetKey, top: 0 };
    grid.scrollTop = seen.current.top;
    setScrollTop(grid.scrollTop);
    let height = grid.clientHeight;
    setViewHeight(height);
    const observer = new ResizeObserver(() => {
      // 표가 낮아져도(파일을 열면 헥스와 나란히) 보이던 고른 줄은 계속 보이게
      const bottom = headHeight + (cursorRef.current + 1) * rowHeight;
      const hidden = bottom - grid.scrollTop;
      if (hidden <= height && hidden > grid.clientHeight)
        grid.scrollTop = bottom - grid.clientHeight;
      height = grid.clientHeight;
      setViewHeight(height);
    });
    observer.observe(grid);
    return () => observer.disconnect();
  }, [resetKey, visible, headHeight, rowHeight]);

  // 고른 줄이 보이도록 스크롤 (열 머리 줄에 가리지 않게)
  const moveTo = (i: number) => {
    const next = Math.max(0, Math.min(count - 1, i));
    setCursor(next);
    const grid = gridRef.current;
    if (!grid) return;
    const top = headHeight + next * rowHeight;
    if (top < grid.scrollTop + headHeight) grid.scrollTop = top - headHeight;
    else if (top + rowHeight > grid.scrollTop + grid.clientHeight)
      grid.scrollTop = top + rowHeight - grid.clientHeight;
  };

  /** ↑↓ PageUp/PageDown Home/End, 처리했으면 참 */
  const moveByKey = (e: React.KeyboardEvent) => {
    const page = Math.max(1, Math.floor(viewHeight / rowHeight) - 1);
    const to = {
      ArrowDown: cursor + 1,
      ArrowUp: cursor - 1,
      PageDown: cursor + page,
      PageUp: cursor - page,
      Home: 0,
      End: count - 1,
    }[e.key];
    if (to === undefined) return false;
    moveTo(to);
    return true;
  };

  return {
    gridRef,
    cursor,
    setCursor,
    /** 줄을 고르고 표에 초점 (키보드로 이어서) */
    pick: (i: number) => {
      setCursor(i);
      gridRef.current?.focus({ preventScroll: true });
    },
    moveByKey,
    onScroll: (e: React.UIEvent<HTMLElement>) => {
      const { scrollTop: top } = e.currentTarget;
      seen.current = { resetKey, top };
      setScrollTop(top);
    },
    first: Math.min(
      count,
      Math.max(0, Math.floor(scrollTop / rowHeight) - OVERSCAN)
    ),
    last: Math.min(
      count,
      Math.ceil((scrollTop + viewHeight) / rowHeight) + OVERSCAN
    ),
  };
}
