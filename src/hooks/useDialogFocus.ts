import { useEffect, useRef } from 'react';

const FOCUSABLE =
  'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

/**
 * 창이 열려 있는 동안 초점을 창 안에 둠: 열면 창으로, Tab은 창 안에서만 돌고, 닫으면 열기 전의 자리로
 * (돌려준 ref를 tabIndex={-1}인 창에 답. 열자마자 적을 칸에는 data-autofocus)
 */
export function useDialogFocus<T extends HTMLElement>(open: boolean) {
  const ref = useRef<T>(null);
  // 열기 전에 초점이 있던 곳, 되돌리려고 기다리는 타이머
  const before = useRef<HTMLElement | null>(null);
  const pending = useRef(0);
  useEffect(() => {
    const box = ref.current;
    if (!open || !box) return;
    window.clearTimeout(pending.current);
    // 안의 칸이 이미 초점을 받았으면 (개발 모드에서 다시 붙을 때) 그대로
    if (!box.contains(document.activeElement)) {
      before.current = document.activeElement as HTMLElement | null;
      // 바로 적을 칸이 있으면 그 칸으로 (data-autofocus)
      (box.querySelector<HTMLElement>('[data-autofocus]') ?? box).focus();
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const items = [...box.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
        (el) => el.getClientRects().length > 0
      );
      const first = items[0] ?? box;
      const last = items[items.length - 1] ?? box;
      const at = document.activeElement;
      const next = !box.contains(at)
        ? first
        : e.shiftKey
          ? (at === first || at === box) && last
          : at === last && first;
      if (!next) return;
      e.preventDefault();
      next.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      // 조금 뒤에: 창을 닫게 한 Enter의 나머지 동작이 되돌아간 단추를 누르지 않게
      pending.current = window.setTimeout(() => {
        if (before.current?.isConnected) before.current.focus();
        before.current = null;
      });
    };
  }, [open]);
  return ref;
}
