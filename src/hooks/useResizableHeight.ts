import { useCallback, useEffect, useRef, useState } from 'react';

// 저장해 둔 높이도 화면 높이의 이 비율까지만 (휴대폰에서 헥스 뷰어를 밀어내지 않게)
const MAX_SHARE = 0.7;

const maxHeight = () =>
  typeof window === 'undefined' ? Infinity : window.innerHeight * MAX_SHARE;

/**
 * 아래 끝을 끌어 높이를 바꾸는 칸 (탐색기 트리, 파일 목록)
 * 바꾼 높이는 브라우저에 기억 (저장할 수 없는 환경이면 이번에만)
 * initial이 null이면 정해 둔 높이 없이 CSS 최대 높이를 따름
 */
export function useResizableHeight(
  storageKey: string,
  min: number,
  initial: number | null
) {
  const [height, setHeight] = useState<number | null>(initial);
  // 끄는 중에 칸이 사라지면 창에 단 리스너를 떼기 위해
  const stopDrag = useRef<(() => void) | null>(null);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(storageKey));
      if (saved >= min) setHeight(Math.min(saved, Math.max(min, maxHeight())));
    } catch {
      // 저장소를 쓸 수 없으면 처음 높이 그대로
    }
    return () => stopDrag.current?.();
  }, [storageKey, min]);

  /** 손잡이를 누를 때: 끄는 동안 element의 높이를 바꿈 */
  const startResize = useCallback(
    (e: React.PointerEvent, element: HTMLElement | null) => {
      if (!element) return;
      e.preventDefault();
      const startY = e.clientY;
      const start = element.getBoundingClientRect().height;
      let last = start;
      // 실제로 끌었을 때만 저장 (누르기만 하면 지금 보이는 높이로 덮어쓰지 않게,
      // 항목이 적어 줄여 그린 파일 목록에서 눌러도 정해 둔 높이가 줄지 않음)
      let moved = false;
      const move = (ev: PointerEvent) => {
        moved = true;
        last = Math.min(
          Math.max(min, start + ev.clientY - startY),
          Math.max(min, maxHeight())
        );
        setHeight(last);
      };
      const stop = () => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', end);
        window.removeEventListener('pointercancel', end);
        stopDrag.current = null;
      };
      const end = () => {
        stop();
        if (!moved) return;
        try {
          localStorage.setItem(storageKey, String(Math.round(last)));
        } catch {
          // 저장 못 해도 이번에는 그대로 씀
        }
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', end);
      window.addEventListener('pointercancel', end);
      stopDrag.current = stop;
    },
    [storageKey, min]
  );

  return { height, startResize };
}
