import type { Metadata } from 'next';
import MainLayout from '@/layouts/MainLayout/MainLayout';
import DropzoneWrapper from '@/components/DropzoneWrapper/DropzoneWrapper';
import Modal from '@/components/common/Modal/Modal';
import { type Locale } from '@/locales/routing';
import { getMarkdownData } from '@/utils/getMarkdown';
import { SITE_INFO } from '@/constants/seo';
import { pageMetadata } from '@/utils/pageMetadata';

type Props = {
  params: Promise<{ locale: Locale }>;
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale } = await props.params;
  return pageMetadata({ locale, ...(SITE_INFO[locale] ?? SITE_INFO.en) });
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
