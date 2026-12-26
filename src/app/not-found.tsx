import type { Metadata } from 'next';
import NotFoundLayout from '@/layouts/NotFoundLayout/NotFoundLayout';
import { NOT_FOUND_SCRIPT } from '@/constants/themeScript';
import { CRITICAL_CSS } from '@/components/common/CriticalCss';
import GoogleScripts from './GoogleScripts';

// 루트 layout의 robots(index, follow)를 덮어써 없는 페이지가 색인되지 않도록
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: CRITICAL_CSS }} />
        {/* React가 렌더링되기 전, 브라우저가 HTML을 읽자마자 즉시 실행되는 스크립트 */}
        <script dangerouslySetInnerHTML={{ __html: NOT_FOUND_SCRIPT }} />
      </head>
      <body>
        <NotFoundLayout />
        <GoogleScripts />
      </body>
    </html>
  );
}
