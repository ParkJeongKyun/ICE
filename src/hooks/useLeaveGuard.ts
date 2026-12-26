import { useEffect } from 'react';

/** 참인 동안 페이지를 닫거나 새로 고치려 하면 브라우저가 한 번 물어봄 (오래 걸린 일이나 저장하지 않은 것을 잃지 않게) */
export function useLeaveGuard(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const ask = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      // 일부 브라우저는 returnValue가 있어야 물어봄
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', ask);
    return () => window.removeEventListener('beforeunload', ask);
  }, [active]);
}
