import { useCallback, useEffect, useRef, useState } from 'react';

const STORAGE_KEY = 'ice_mobile_panel_share';
// 지금까지의 고정 높이 (가운데 영역의 65%)
const DEFAULT_SHARE = 0.65;
// 헥스 뷰어와 패널 어느 쪽도 너무 작아지지 않게
const MIN_SHARE = 0.2;
const MAX_SHARE = 0.85;
const KEY_STEP = 0.05;

const clamp = (v: number) => Math.min(MAX_SHARE, Math.max(MIN_SHARE, v));

const save = (v: number) => {
  try {
    localStorage.setItem(STORAGE_KEY, v.toFixed(3));
  } catch {
    // 저장 못 해도 이번에는 그대로 씀
  }
};

/**
 * 휴대폰 화면 아래 정보·도구 패널이 가운데 영역에서 차지하는 비율 (위아래로 끌어 바꿈)
 * 비율로 기억해 화면을 돌려도 같은 비율, 바꾼 값은 브라우저에 기억 (저장할 수 없는 환경이면 이번에만)
 */
export function useMobilePanelShare() {
  const [share, setShareState] = useState(DEFAULT_SHARE);
  // 끌기·키보드가 지금 값을 바로 읽도록 같은 값을 ref에도
  const shareRef = useRef(DEFAULT_SHARE);
  const setShare = useCallback((v: number) => {
    shareRef.current = v;
    setShareState(v);
  }, []);
  // 끄는 중에 화면이 사라지면 창에 단 리스너를 떼기 위해
  const stopDrag = useRef<(() => void) | null>(null);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(STORAGE_KEY));
      if (saved > 0) setShare(clamp(saved));
    } catch {
      // 저장소를 쓸 수 없으면 처음 비율 그대로
    }
    return () => stopDrag.current?.();
  }, [setShare]);

  /** 손잡이를 누를 때: 끄는 만큼 패널이 커지거나 작아짐 (layout은 가운데 영역 전체) */
  const startResize = useCallback(
    (e: React.PointerEvent, layout: HTMLElement | null) => {
      if (!layout) return;
      e.preventDefault();
      const startY = e.clientY;
      const total = layout.getBoundingClientRect().height;
      const start = shareRef.current;
      let last = start;
      // 실제로 끌었을 때만 저장 (누르기만 하면 그대로)
      let moved = false;
      const move = (ev: PointerEvent) => {
        moved = true;
        last = clamp(start + (startY - ev.clientY) / total);
        setShare(last);
      };
      const stop = () => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', end);
        window.removeEventListener('pointercancel', end);
        stopDrag.current = null;
      };
      const end = () => {
        stop();
        if (moved) save(last);
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', end);
      window.addEventListener('pointercancel', end);
      stopDrag.current = stop;
    },
    [setShare]
  );

  /** 키보드: ↑ 패널을 키움, ↓ 줄임 */
  const onKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      e.preventDefault();
      const next = clamp(
        shareRef.current + (e.key === 'ArrowUp' ? KEY_STEP : -KEY_STEP)
      );
      setShare(next);
      save(next);
    },
    [setShare]
  );

  return { share, startResize, onKeyDown };
}
