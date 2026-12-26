import { type Locale } from '@/locales/routing';
import { SITE_URL, pageUrl } from '@/constants/site';
import { SITE_INFO } from '@/constants/seo';

interface JsonLdProps {
  locale: Locale;
}

export default function JsonLd({ locale }: JsonLdProps) {
  const isKo = locale === 'ko';

  // 1. 현재 언어 경로를 포함한 URL 생성
  const currentUrl = pageUrl(locale);

  // ID값은 전역적인 식별자이므로 그대로 두거나 도메인 루트를 기준으로 하는 것이 일반적입니다.
  const PERSON_ID = `${SITE_URL}/#person`;
  const ORG_ID = `${SITE_URL}/#organization`;

  const personJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': PERSON_ID,
    name: 'Park Jeong Kyun',
    nationality: 'South Korea',
    email: 'dbzoseh84@gmail.com',
    jobTitle: [
      'Digital Forensics Expert',
      'Security Engineer',
      'Full-Stack Developer',
    ],
    knowsAbout: [
      'Digital Forensics',
      'Information Security',
      'Incident Response',
      'Full-Stack Development',
      'Python',
      'TypeScript',
      'JavaScript',
      'Go',
    ],
  };

  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORG_ID,
    name: 'ICE Forensic',
    url: pageUrl(),
    logo: `${SITE_URL}/logo.png`,
    description: isKo
      ? '웹 기반 디지털 포렌식 도구'
      : 'Web-based Digital Forensic Tool',
    sameAs: ['https://github.com/ParkJeongKyun/ICE'],
    founder: { '@id': PERSON_ID },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'Technical Support',
      email: 'dbzoseh84@gmail.com',
    },
  };

  const webApplicationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'ICE Forensic',
    // 3. 애플리케이션의 공식 URL을 현재 언어 경로로 일치 (중요)
    url: currentUrl,
    applicationCategory: 'SecurityApplication',
    operatingSystem: 'Any',
    softwareVersion: process.env.NEXT_PUBLIC_APP_VERSION,
    browserRequirements: 'Requires JavaScript and WebAssembly',
    isAccessibleForFree: true,
    screenshot: `${SITE_URL}/images/sample/sample${isKo ? '' : '_en'}.webp`,
    softwareHelp: `https://docs.ice-forensic.com/${locale}/ice/guide`,
    license: 'https://github.com/ParkJeongKyun/ICE/blob/main/LICENSE',
    description: SITE_INFO[locale].description,
    featureList: SITE_INFO[locale].features,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    creator: { '@id': PERSON_ID },
    publisher: { '@id': ORG_ID },
    inLanguage: isKo ? 'ko' : 'en',
    alternateName: isKo ? 'ICE 포렌식 도구' : 'ICE Forensic Tool',
  };

  const combinedJsonLd = [
    personJsonLd,
    organizationJsonLd,
    webApplicationJsonLd,
  ];

  return (
    <script
      type="application/ld+json"
      // JSON 내부에 멀티바이트 문자(한글)가 있을 수 있으므로 안정적인 문자열화
      dangerouslySetInnerHTML={{ __html: JSON.stringify(combinedJsonLd) }}
    />
  );
}
