'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/** 데스크톱용 주소로 접속한 아이패드는 Mac으로 나옴 */
const isIos = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

/**
 * 아이폰은 글자가 16px보다 작은 입력 칸을 누르면 화면을 확대함: 그 확대만 막음
 * (손가락으로 벌리는 확대는 Safari가 이 값과 관계없이 허용, 다른 iOS 앱 안의 브라우저는 막을 수 있음.
 * 안드로이드는 입력 칸에서 확대하지 않고, 넣으면 벌리는 확대만 막히므로 넣지 않음)
 */
export default function InputZoomGuard() {
  const pathname = usePathname();

  useEffect(() => {
    if (!isIos()) return;
    const meta = document.querySelector<HTMLMetaElement>(
      'meta[name="viewport"]'
    );
    if (meta && !meta.content.includes('maximum-scale'))
      meta.content += ', maximum-scale=1';
  }, [pathname]);

  return null;
}
