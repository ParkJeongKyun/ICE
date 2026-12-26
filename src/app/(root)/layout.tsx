import type { Metadata } from 'next';
import { THEME_AND_LOCALE_SCRIPT } from '@/constants/themeScript';
import { CRITICAL_CSS } from '@/components/common/CriticalCss';
import GoogleScripts from '../GoogleScripts';
import { pageUrl } from '@/constants/site';
import { SITE_INFO } from '@/constants/seo';

export const metadata: Metadata = {
  // 사이트 이름은 루트 layout의 title template("%s | ICE Forensic")이 붙임
  title: SITE_INFO.en.title,
  description: SITE_INFO.en.description,
  alternates: {
    canonical: pageUrl(),
    languages: {
      ko: pageUrl('ko'),
      en: pageUrl('en'),
      'x-default': pageUrl(),
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: CRITICAL_CSS }} />
        <script dangerouslySetInnerHTML={{ __html: THEME_AND_LOCALE_SCRIPT }} />
      </head>
      <body>
        {children}
        <GoogleScripts />
      </body>
    </html>
  );
}
