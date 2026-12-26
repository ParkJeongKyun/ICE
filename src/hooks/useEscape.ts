import { useEffect, useRef } from 'react';

/** 떠 있는 창: 열려 있는 동안 Esc를 누르면 닫음 (안에서 이미 처리한 것과 한글 조합 중인 것은 빼고) */
export function useEscape(open: boolean, close: () => void) {
  const latest = useRef(close);
  latest.current = close;
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.isComposing && !e.defaultPrevented)
        latest.current();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);
}
