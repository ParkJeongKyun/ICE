'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';

export default function ThemeInitializer() {
  const { config } = useConfig();
  const pathname = usePathname();

  useEffect(() => {
    const theme = config.theme || 'dark';
    const system = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const isDark = theme === 'dark' || (theme === 'system' && system.matches);
      document.documentElement.classList.toggle('dark', isDark);
    };
    apply();
    // 시스템 설정을 따를 때는 OS의 설정이 바뀌면 바로
    if (theme !== 'system') return;
    system.addEventListener('change', apply);
    return () => system.removeEventListener('change', apply);
  }, [config.theme, pathname]);

  return null;
}
