import { useCallback, useEffect, useRef, useState } from 'react';
import { trackDrag } from '@/utils/trackDrag';

// 저장해 둔 높이도 화면 높이의 이 비율까지만 (휴대폰에서 헥스 뷰어를 밀어내지 않게)
const MAX_SHARE = 0.7;

const maxHeight = () =>
  typeof window === 'undefined' ? Infinity : window.innerHeight * MAX_SHARE;

/** 기억해 둔 높이 (없거나 저장소를 쓸 수 없으면 undefined) */
function savedHeight(storageKey: string, min: number) {
  try {
    const saved = Number(localStorage.getItem(storageKey));
    return saved >= min
      ? Math.min(saved, Math.max(min, maxHeight()))
      : undefined;
  } catch {
    return undefined;
  }
}

/**
 * 아래 끝을 끌어 높이를 바꾸는 칸 (탐색기 트리, 파일 목록)
 * 내용과 상관없이 정한 높이로 그리고, 바꾼 높이는 브라우저에 기억 (저장할 수 없는 환경이면 이번에만)
 */
export function useResizableHeight(
  storageKey: string,
  min: number,
  initial: number
) {
  // 처음부터 기억한 높이로 (나중에 바꾸면 되돌린 스크롤이 어긋남)
  const [height, setHeight] = useState(
    () => savedHeight(storageKey, min) ?? initial
  );
  // 끄는 중에 칸이 사라지면 창에 단 리스너를 떼기 위해
  const stopDrag = useRef<(() => void) | null>(null);

  useEffect(() => {
    const saved = savedHeight(storageKey, min);
    if (saved) setHeight(saved);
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
      // (누르기만 하면 저장하지 않음: 좁은 화면에서 줄어 보이는 칸을 눌러도 정해 둔 높이가 줄지 않게)
      stopDrag.current = trackDrag(
        (ev) => {
          last = Math.min(
            Math.max(min, start + ev.clientY - startY),
            Math.max(min, maxHeight())
          );
          setHeight(last);
        },
        () => {
          try {
            localStorage.setItem(storageKey, String(Math.round(last)));
          } catch {
            // 저장 못 해도 이번에는 그대로 씀
          }
        }
      );
    },
    [storageKey, min]
  );

  return { height, startResize };
}
