// jsdom 환경 테스트에서 toBeInTheDocument 등 DOM matcher 사용
import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

afterEach(() => {
  cleanup();
});

// jsdom에는 matchMedia가 없음 (마우스를 쓰는 넓은 화면으로 봄)
if (typeof window !== 'undefined' && !window.matchMedia)
  window.matchMedia = (media) =>
    ({
      media,
      matches: false,
      addEventListener: () => {},
      removeEventListener: () => {},
    }) as unknown as MediaQueryList;
