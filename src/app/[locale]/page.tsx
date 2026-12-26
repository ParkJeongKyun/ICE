import type { Metadata } from 'next';
import MainLayout from '@/layouts/MainLayout/MainLayout';
import DropzoneWrapper from '@/components/DropzoneWrapper/DropzoneWrapper';
import Modal from '@/components/common/Modal/Modal';
import { type Locale } from '@/locales/routing';
import { getMarkdownData } from '@/utils/getMarkdown';
import { SITE_URL, pageUrl } from '@/constants/site';
import { SITE_INFO } from '@/constants/seo';

type Props = {
  params: Promise<{ locale: Locale }>;
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale } = await props.params;
  const isKo = locale === 'ko';

  const { title, description, keywords } = SITE_INFO[locale] ?? SITE_INFO.en;

  return {
    title: title,
    description: description,
    keywords: keywords,
    alternates: {
      canonical: pageUrl(locale),
      languages: {
        en: pageUrl('en'),
        ko: pageUrl('ko'),
        // sitemap과 동일: 메인 페이지의 기본 언어 페이지는 루트(언어 선택)
        'x-default': pageUrl(),
      },
    },
    openGraph: {
      title: title,
      description: description,
      url: pageUrl(locale),
      locale: isKo ? 'ko_KR' : 'en_US',
      type: 'website',
      images: [
        {
          url: `${SITE_URL}/pullLogo.png`,
          width: 1000,
          height: 400,
          alt: 'ICE Forensic Logo',
        },
      ],
    },
  };
}

export default async function HomePage(props: Props) {
  const params = await props.params;
  const locale = params.locale;

  const markdownData = getMarkdownData(locale, ['about']);

  return (
    <>
      <DropzoneWrapper>
        <MainLayout />
        <Modal markdownData={markdownData} />
      </DropzoneWrapper>
    </>
  );
}
