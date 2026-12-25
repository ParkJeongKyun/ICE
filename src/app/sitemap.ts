import { MetadataRoute } from 'next';
import { pageUrl } from '@/constants/site';

export const dynamic = 'force-static';

/**
 * 언어마다의 페이지와 언어를 고르는 첫 페이지
 * 고친 날짜(lastModified)는 적지 않음: 배포할 때마다 모두 오늘이 되면 검색엔진이 믿지 않음
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const languages = (route: string) => ({
    en: pageUrl('en', route),
    ko: pageUrl('ko', route),
    'x-default': route ? pageUrl('en', route) : pageUrl(),
  });
  return [
    { url: pageUrl(), alternates: { languages: languages('') } },
    ...['', 'docs', 'about', 'privacy'].flatMap((route) =>
      ['en', 'ko'].map((locale) => ({
        url: pageUrl(locale, route),
        alternates: { languages: languages(route) },
      }))
    ),
  ];
}
