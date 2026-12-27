import { useCallback, useEffect, useRef, useState } from 'react';
import { trackDrag } from '@/utils/trackDrag';

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** 끄는 곳: 옮기기, 또는 크기를 바꿀 변 (n: 위, s: 아래, w: 왼쪽, e: 오른쪽) */
export type Grip = 'move' | 'n' | 's' | 'w' | 'e' | 'nw' | 'ne' | 'sw' | 'se';

const GAP = 8;

/** 창이 화면 밖으로 나가지 않게 (화면이 최소 크기보다 작으면 화면에 맞춤) */
export function fitRect(
  r: Rect,
  min: Pick<Rect, 'width' | 'height'>,
  view: Pick<Rect, 'width' | 'height'>
): Rect {
  const side = (at: number, size: number, least: number, space: number) => {
    const room = Math.max(0, space - GAP * 2);
    const length = Math.min(Math.max(size, least), room);
    return [
      Math.min(Math.max(GAP, at), Math.max(GAP, space - GAP - length)),
      length,
    ];
  };
  const [x, width] = side(r.x, r.width, min.width, view.width);
  const [y, height] = side(r.y, r.height, min.height, view.height);
  return { x, y, width, height };
}

/** 끈 만큼 옮기거나 크기를 바꿈 (왼쪽·위를 끌면 반대쪽 변은 그대로) */
export function dragRect(
  r: Rect,
  grip: Grip,
  dx: number,
  dy: number,
  min: Pick<Rect, 'width' | 'height'>,
  view: Pick<Rect, 'width' | 'height'>
): Rect {
  if (grip === 'move')
    return fitRect({ ...r, x: r.x + dx, y: r.y + dy }, min, view);
  const clamp = (v: number, low: number, high: number) =>
    Math.max(low, Math.min(v, high));
  let { x, y, width, height } = r;
  const right = x + width;
  const bottom = y + height;
  if (grip.includes('e'))
    width = clamp(width + dx, min.width, view.width - GAP - x);
  if (grip.includes('s'))
    height = clamp(height + dy, min.height, view.height - GAP - y);
  if (grip.includes('w')) {
    x = clamp(x + dx, GAP, right - min.width);
    width = right - x;
  }
  if (grip.includes('n')) {
    y = clamp(y + dy, GAP, bottom - min.height);
    height = bottom - y;
  }
  return fitRect({ x, y, width, height }, min, view);
}

const isRect = (v: unknown): v is Rect =>
  !!v &&
  (['x', 'y', 'width', 'height'] as const).every((k) =>
    Number.isFinite((v as Rect)[k])
  );

/** 창을 둘 수 있는 곳: 상태 표시줄 위, 휴대폰 자판이 올라왔으면 자판 위 (top: 화면이 밀려 올라간 만큼) */
function readView(bottom: number) {
  const height = window.innerHeight - bottom;
  const seen = window.visualViewport;
  // 손가락으로 확대한 것은 자판이 아님
  const keyboard = seen && seen.scale <= 1.01 && seen.height < height;
  return {
    width: window.innerWidth,
    height: keyboard ? seen.height : height,
    top: keyboard ? seen.offsetTop : 0,
  };
}

/**
 * 끌어 옮기고 크기를 바꾸는 떠 있는 창
 * 자리와 크기는 브라우저에 기억하고 (저장할 수 없으면 이번에만), 화면이 작아지거나 자판이 올라오면
 * 그동안만 그 안으로 들여놓음
 * bottom: 아래에 비워 둘 높이 (상태 표시줄)
 */
export function useFloatingWindow(
  storageKey: string,
  min: Pick<Rect, 'width' | 'height'>,
  initial: Pick<Rect, 'width' | 'height'>,
  bottom: number
) {
  // 브라우저에서 열 때만 그리므로 바로 화면 크기를 읽음
  const [view, setView] = useState(() => readView(bottom));
  // 사용자가 정한 자리
  const [placed, setPlaced] = useState<Rect>(() => {
    let saved: unknown;
    try {
      saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
    } catch {
      // 저장소를 쓸 수 없거나 값이 깨졌으면 처음 자리로
    }
    // 처음 자리: 오른쪽 아래
    return isRect(saved)
      ? saved
      : fitRect({ x: view.width, y: view.height, ...initial }, min, view);
  });
  const shown = fitRect(placed, min, view);
  const now = useRef({ placed, shown });
  now.current = { placed, shown };
  const stopDrag = useRef<(() => void) | null>(null);

  const minWidth = min.width;
  const minHeight = min.height;
  useEffect(() => {
    const onResize = () => setView(readView(bottom));
    const seen = window.visualViewport;
    window.addEventListener('resize', onResize);
    seen?.addEventListener('resize', onResize);
    seen?.addEventListener('scroll', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      seen?.removeEventListener('resize', onResize);
      seen?.removeEventListener('scroll', onResize);
      stopDrag.current?.();
    };
  }, [bottom]);

  const keep = useCallback(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(now.current.placed));
    } catch {
      // 저장 못 해도 이번에는 그대로 씀
    }
  }, [storageKey]);

  const startDrag = useCallback(
    (e: React.PointerEvent, grip: Grip) => {
      if (e.button !== 0) return;
      e.preventDefault();
      stopDrag.current?.();
      const { shown: start, placed: kept } = now.current;
      const { clientX, clientY } = e;
      stopDrag.current = trackDrag((ev) => {
        const moved = dragRect(
          start,
          grip,
          ev.clientX - clientX,
          ev.clientY - clientY,
          { width: minWidth, height: minHeight },
          readView(bottom)
        );
        // 자판 등으로 줄어 보이는 동안 옮긴 것은 자리만 (정해 둔 크기는 그대로)
        setPlaced(
          grip === 'move'
            ? { ...moved, width: kept.width, height: kept.height }
            : moved
        );
      }, keep);
    },
    [keep, minWidth, minHeight, bottom]
  );

  return { rect: { ...shown, y: shown.y + view.top }, startDrag };
}
