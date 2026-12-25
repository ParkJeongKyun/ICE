import type { Metadata } from 'next';
import PrivacyLayout from '@/layouts/PrivacyLayout/PrivacyLayout';
import { type Locale } from '@/locales/routing';
import { pageMetadata } from '@/utils/pageMetadata';

type Props = {
  params: Promise<{ locale: Locale }>;
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale } = await props.params;
  const isKo = locale === 'ko';

  const title = isKo ? '개인정보 처리방침' : 'Privacy Policy';

  const description = isKo
    ? 'ICE Forensic의 개인정보 처리방침. 클라이언트 기반 처리로 파일 데이터는 서버로 전송되지 않습니다.'
    : 'ICE Forensic Privacy Policy. Client-side processing ensures your files are never uploaded to our servers.';

  return pageMetadata({
    locale,
    route: 'privacy',
    title,
    description,
    keywords: isKo
      ? ['개인정보 처리방침', '프라이버시', '데이터 보호', 'ICE Forensic']
      : ['Privacy Policy', 'Privacy', 'Data Protection', 'ICE Forensic'],
  });
}

export default async function PrivacyPage() {
  return <PrivacyLayout />;
}
