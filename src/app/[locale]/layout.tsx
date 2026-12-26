import { NextIntlClientProvider } from 'next-intl';
import { routing, type Locale } from '@/locales/routing';
import { getMessages } from 'next-intl/server';
import { MessageProvider } from '@/contexts/MessageContext/MessageContext';
import { redirect } from 'next/navigation';
import type { Metadata, Viewport } from 'next';
import JsonLd from './JsonLd';
import GoogleScripts from '../GoogleScripts';
import ThemeInitializer from '@/components/common/ThemeInitializer';
import { THEME_AND_LOCALE_SCRIPT } from '@/constants/themeScript';
import { CRITICAL_CSS } from '@/components/common/CriticalCss';
import { SITE_URL } from '@/constants/site';
import { SITE_INFO } from '@/constants/seo';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#000000',
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const isKo = locale === 'ko';

  const { description, keywords } = SITE_INFO[locale] ?? SITE_INFO.en;

  return {
    description,
    keywords,
    openGraph: {
      locale: isKo ? 'ko_KR' : 'en_US',
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = (await params) as { locale: Locale };

  // 유효하지 않은 locale이면 기본 언어로 리다이렉트
  if (!routing.locales.includes(locale)) {
    redirect('/en');
  }

  const messages = await getMessages({ locale: locale || 'en' });

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: CRITICAL_CSS }} />
        <script dangerouslySetInnerHTML={{ __html: THEME_AND_LOCALE_SCRIPT }} />
        <meta charSet="utf-8" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="msapplication-TileColor" content="#000000" />
        <meta name="msapplication-TileImage" content={`${SITE_URL}/logo.png`} />
        <link rel="manifest" href={`${SITE_URL}/manifest.json`} />
        <link rel="apple-touch-icon" href={`${SITE_URL}/logo.png`} />
        <meta name="google-adsense-account" content="ca-pub-9099594574723250" />
        {/* Security: CSP & Referrer (GitHub Pages는 서버 헤더 불가 → 메타 태그로 대체) */}
        <meta
          httpEquiv="Content-Security-Policy"
          content="default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://*.googletagmanager.com https://www.google-analytics.com; img-src 'self' data: blob: https:; style-src 'self' 'unsafe-inline'; connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://www.google.com https://ipinfo.io https://nominatim.openstreetmap.org; worker-src 'self' blob:; manifest-src 'self' https://www.ice-forensic.com;"
        />
        <meta name="referrer" content="strict-origin-when-cross-origin" />
        {/* WebMCP(브라우저 AI 에이전트용 도구) Chrome 실험 기능 사용 등록 */}
        {process.env.NEXT_PUBLIC_WEBMCP_TOKEN && (
          <meta
            httpEquiv="origin-trial"
            content={process.env.NEXT_PUBLIC_WEBMCP_TOKEN}
          />
        )}
      </head>
      <body suppressHydrationWarning>
        <JsonLd locale={locale} />

        <NextIntlClientProvider locale={locale} messages={messages}>
          <ThemeInitializer />
          <MessageProvider>{children}</MessageProvider>
        </NextIntlClientProvider>

        {/* Google scripts (production only) */}
        <GoogleScripts />
      </body>
    </html>
  );
}
