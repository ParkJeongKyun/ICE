import { useSyncExternalStore } from 'react';
import { COARSE } from '@/constants/touch';

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(COARSE);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};

/** 손가락으로 쓰는 기기인지 (줄 높이를 셈해야 하는 곳에서, 모양만이면 CSS의 --touch-row) */
export const useCoarse = () =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(COARSE).matches,
    () => false
  );
