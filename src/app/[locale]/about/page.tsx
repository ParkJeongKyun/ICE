import type { Metadata } from 'next';
import AboutLayout from '@/layouts/AboutLayout/AboutLayout';
import { type Locale } from '@/locales/routing';
import { pageMetadata } from '@/utils/pageMetadata';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isKo = locale === 'ko';

  const title = isKo ? '개발자 소개' : 'About Developer';

  const description = isKo
    ? '박정균 개발자 소개. 디지털 포렌식, 정보보안, 침해사고대응 전문가.'
    : 'Park Jeong Kyun - Digital Forensics, Information Security, and Incident Response Expert.';

  return pageMetadata({
    locale,
    route: 'about',
    title,
    description,
    type: 'profile',
    keywords: isKo
      ? ['개발자 소개', '박정균', '디지털 포렌식', '정보보안', '포렌식 전문가']
      : [
          'About Developer',
          'Park Jeong Kyun',
          'Digital Forensics',
          'Information Security',
        ],
  });
}

export default function AboutPage() {
  return <AboutLayout />;
}
