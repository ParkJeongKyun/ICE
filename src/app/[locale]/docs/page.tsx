import type { Metadata } from 'next';
import DocsLayout from '@/layouts/DocsLayout/DocsLayout';
import { getMarkdownData } from '@/utils/getMarkdown';
import { type Locale } from '@/locales/routing';
import { pageMetadata } from '@/utils/pageMetadata';
import en from '@/locales/en/translation.json';
import ko from '@/locales/ko/translation.json';

type Props = {
  params: Promise<{ locale: Locale }>;
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale } = await props.params;
  const isKo = locale === 'ko';

  const title = isKo
    ? 'ICE 소개와 자주 묻는 질문'
    : 'About ICE Forensic and FAQ';
  const description = isKo
    ? 'ICE Forensic 소개와 자주 묻는 질문: 디스크 이미지(dd·E01), 삭제된 파일, YARA 검사, 분석 엔진(The Sleuth Kit)과 신뢰도 검증 결과, 개인정보, AI 에이전트 연결'
    : 'Answers about ICE Forensic: dd and E01 disk images, deleted files, YARA, its engines (The Sleuth Kit) and validation results, privacy, and AI agents.';

  return pageMetadata({ locale, route: 'docs', title, description });
}

export default async function DocsPage(props: Props) {
  const params = await props.params;
  const locale = params.locale;

  const markdownData = getMarkdownData(locale, ['about']);

  // 화면에 보이는 질문과 답 그대로 (검색엔진과 AI 검색이 읽는 형식)
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: locale,
    mainEntity: (locale === 'ko' ? ko : en).faq.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <DocsLayout markdownData={markdownData} />
    </>
  );
}
