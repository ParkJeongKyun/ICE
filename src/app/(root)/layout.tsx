import type { Metadata } from 'next';
import { THEME_AND_LOCALE_SCRIPT } from '@/constants/themeScript';
import { CRITICAL_CSS } from '@/components/common/CriticalCss';
import GoogleScripts from '../GoogleScripts';
import { pageUrl } from '@/constants/site';
import { SITE_INFO } from '@/constants/seo';
import { pageMetadata } from '@/utils/pageMetadata';

const { description, keywords } = SITE_INFO.en;
export const metadata: Metadata = {
  ...pageMetadata({
    locale: 'en',
    title: 'Free Digital Forensics Tool in Your Browser',
    description,
    keywords,
  }),
  // 언어를 고르는 첫 페이지: 영어 메인과 따로
  alternates: {
    canonical: pageUrl(),
    languages: {
      ko: pageUrl('ko'),
      en: pageUrl('en'),
      'x-default': pageUrl(),
    },
  },
};

/** 검색 결과에 보일 사이트 이름 (첫 페이지의 것을 씀) */
const webSite = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'ICE Forensic',
  alternateName: 'ICE',
  url: `${pageUrl()}/`,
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webSite) }}
        />
        {children}
        <GoogleScripts />
      </body>
    </html>
  );
}
