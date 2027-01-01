import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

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
  tileWidth,
}: {
  count: number;
  rowHeight: number;
  /** 바둑판: 한 칸의 가장 좁은 너비 (한 줄에 들어가는 만큼 놓음, 없으면 한 줄에 하나) */
  tileWidth?: number;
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
  const [viewWidth, setViewWidth] = useState(0);
  const perRow = tileWidth ? Math.max(1, Math.floor(viewWidth / tileWidth)) : 1;
  const lineOf = (i: number) => Math.floor(i / perRow);
  const perRowRef = useRef(perRow);

  // 사용자가 줄을 골랐는지 (처음의 맨 윗줄은 고른 것이 아님)
  const [picked, setPicked] = useState(false);
  // 고른 줄의 자세한 내용을 보일 때: 마우스로 처음 고를 때는 더블클릭이 끝날 만큼 뒤에
  // (자세한 내용이 열리며 줄이 밀려 두 번째 누름이 빗나가지 않게)
  const [detail, setDetail] = useState(false);
  const detailSoon = useRef(0);
  useEffect(() => {
    setCursor(0);
    setPicked(false);
    setDetail(false);
    return () => window.clearTimeout(detailSoon.current);
  }, [resetKey]);
  // 가렸다 다시 보이면 보던 자리로
  const seen = useRef({ resetKey, top: 0, height: 0 });

  // 표가 새로 그려질 때마다(다른 내용, 숨겼다 다시 보임) 스크롤이 맨 위에서 시작하므로 다시 맞춤
  // 보이는 높이도 이때부터 다시 지켜봄
  useEffect(() => {
    const grid = gridRef.current;
    if (!visible || !grid) return;
    if (seen.current.resetKey !== resetKey)
      seen.current = { resetKey, top: 0, height: 0 };
    grid.scrollTop = seen.current.top;
    setScrollTop(grid.scrollTop);
    // 숨겨져 있었으면 숨기기 전의 높이와 견줌
    let height = seen.current.height || grid.clientHeight;
    const resized = () => {
      if (!grid.clientHeight) return; // 화면에서 숨겨짐
      // 표가 낮아져도(파일을 열면 헥스와 나란히) 보이던 고른 줄은 계속 보이게
      const line = Math.floor(cursorRef.current / perRowRef.current);
      const bottom = headHeight + (line + 1) * rowHeight;
      const hidden = bottom - grid.scrollTop;
      if (hidden <= height && hidden > grid.clientHeight)
        grid.scrollTop = bottom - grid.clientHeight;
      height = seen.current.height = grid.clientHeight;
      setViewHeight(height);
      setViewWidth(grid.clientWidth);
    };
    resized();
    const observer = new ResizeObserver(resized);
    observer.observe(grid);
    return () => observer.disconnect();
  }, [resetKey, visible, headHeight, rowHeight]);

  // 너비가 바뀌어 한 줄에 놓이는 수가 달라져도 보던 것이 보이게
  useLayoutEffect(() => {
    const before = perRowRef.current;
    perRowRef.current = perRow;
    const grid = gridRef.current;
    if (!grid || before === perRow) return;
    // (줄이 줄어 브라우저가 이미 당겨 놓았을 수 있으므로 기억해 둔 자리로)
    const top = Math.floor(seen.current.top / rowHeight) * before;
    grid.scrollTop = Math.floor(top / perRow) * rowHeight;
  }, [perRow, rowHeight]);

  // 고른 줄이 보이도록 스크롤 (열 머리 줄에 가리지 않게)
  const moveTo = (i: number, scroll = true) => {
    const next = Math.max(0, Math.min(count - 1, i));
    setPicked(true);
    setDetail(true);
    setCursor(next);
    const grid = gridRef.current;
    if (!grid || !scroll) return;
    const top = headHeight + lineOf(next) * rowHeight;
    if (top < grid.scrollTop + headHeight) grid.scrollTop = top - headHeight;
    else if (top + rowHeight > grid.scrollTop + grid.clientHeight)
      grid.scrollTop = top + rowHeight - grid.clientHeight;
  };

  /** ↑↓ PageUp/PageDown Home/End (바둑판이면 ←→도), 처리했으면 참 */
  const moveByKey = (e: React.KeyboardEvent) => {
    const page = Math.max(1, Math.floor(viewHeight / rowHeight) - 1) * perRow;
    const to = {
      ...(tileWidth && { ArrowRight: cursor + 1, ArrowLeft: cursor - 1 }),
      // 맨 윗줄과 아랫줄에서는 그대로 (옆 칸으로 튀지 않게)
      ArrowDown: cursor + perRow < count ? cursor + perRow : cursor,
      ArrowUp: cursor >= perRow ? cursor - perRow : cursor,
      PageDown: cursor + page,
      PageUp: cursor - page,
      Home: 0,
      End: count - 1,
    }[e.key as 'Home'];
    if (to === undefined) return false;
    moveTo(to);
    return true;
  };

  // 바둑판은 한 줄이 높고 그림을 읽어야 하므로 조금만 더
  const over = tileWidth ? 1 : OVERSCAN;
  return {
    gridRef,
    cursor,
    /** 고른 줄의 자세한 내용을 보여도 되는지 (줄을 고른 뒤) */
    detail,
    setCursor,
    /** 줄을 고르고 표에 초점 (키보드로 이어서) */
    pick: (i: number) => {
      setPicked(true);
      if (!detail) {
        window.clearTimeout(detailSoon.current);
        detailSoon.current = window.setTimeout(() => setDetail(true), 400);
      }
      setCursor(i);
      gridRef.current?.focus({ preventScroll: true });
    },
    moveByKey,
    /** 그 줄을 고르고 보이게 스크롤 */
    moveTo,
    /** 고른 줄을 다른 번호로 (고르지 않았으면 그대로) */
    follow: (i: number) => {
      if (!picked) return;
      // 다른 곳을 보고 있었으면 끌고 오지 않음
      const grid = gridRef.current;
      const at = grid ? (lineOf(cursor) + 1) * rowHeight - grid.scrollTop : 0;
      moveTo(i, !!grid && at > 0 && at < grid.clientHeight);
    },
    onScroll: (e: React.UIEvent<HTMLElement>) => {
      const { scrollTop: top } = e.currentTarget;
      seen.current = { ...seen.current, resetKey, top };
      setScrollTop(top);
    },
    first: Math.min(
      count,
      Math.max(0, Math.floor(scrollTop / rowHeight) - over) * perRow
    ),
    last: Math.min(
      count,
      (Math.ceil((scrollTop + viewHeight) / rowHeight) + over) * perRow
    ),
    /** 한 줄에 놓이는 수 */
    perRow,
  };
}

/**
 * 찾는 중에 줄의 순서가 바뀌어도 고른 항목을 따라감 (Enter로 다른 파일이 열리지 않게)
 * id: 항목마다 바뀌지 않는 값
 */
export function useFollowRow<T>(
  {
    cursor,
    follow,
  }: Pick<ReturnType<typeof useVirtualRows>, 'cursor' | 'follow'>,
  rows: T[],
  id: (row: T) => unknown
) {
  const last = useRef<{ rows: T[]; id: unknown }>({ rows, id: undefined });
  useLayoutEffect(() => {
    const now = rows[cursor] && id(rows[cursor]);
    const before = last.current;
    last.current = { rows, id: now };
    if (before.rows === rows || before.id === undefined || before.id === now)
      return;
    const moved = rows.findIndex((r) => id(r) === before.id);
    if (moved < 0) return;
    follow(moved);
  });
}
