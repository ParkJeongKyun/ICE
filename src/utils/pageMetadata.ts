import type { Metadata } from 'next';
import type { Locale } from '@/locales/routing';
import { SITE_URL, pageUrl } from '@/constants/site';

/** 링크를 공유할 때 나오는 그림 (1200×630, 화면이 크게 바뀌면 다시 만듦) */
const shareImage = (locale: Locale) => ({
  url: `${SITE_URL}/og-${locale}.jpg`,
  width: 1200,
  height: 630,
  alt: 'ICE Forensic',
});

/**
 * 페이지마다의 검색엔진·링크 미리 보기 정보
 * (openGraph는 상위 layout의 것과 합쳐지지 않고 통째로 바뀌므로 여기서 모두 적음)
 */
export function pageMetadata({
  locale,
  route = '',
  title,
  description,
  keywords,
  type = 'website',
}: {
  locale: Locale;
  /** 언어 뒤의 주소 (메인은 빈 글) */
  route?: string;
  title: string;
  description: string;
  keywords?: string[];
  type?: 'website' | 'profile';
}): Metadata {
  const images = [shareImage(locale)];
  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: pageUrl(locale, route),
      languages: {
        en: pageUrl('en', route),
        ko: pageUrl('ko', route),
        // 메인은 언어를 고르는 첫 페이지, 나머지는 영어 (sitemap과 같음)
        'x-default': route ? pageUrl('en', route) : pageUrl(),
      },
    },
    openGraph: {
      title,
      description,
      url: pageUrl(locale, route),
      siteName: 'ICE Forensic',
      locale: locale === 'ko' ? 'ko_KR' : 'en_US',
      alternateLocale: locale === 'ko' ? 'en_US' : 'ko_KR',
      type,
      images,
    },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}
