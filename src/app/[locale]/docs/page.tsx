import type { Metadata } from 'next';
import DocsLayout from '@/layouts/DocsLayout/DocsLayout';
import { getMarkdownData } from '@/utils/getMarkdown';
import { type Locale } from '@/locales/routing';
import { pageMetadata } from '@/utils/pageMetadata';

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
    ? '디스크 이미지(dd·E01)를 열 수 있는지, 삭제된 파일을 볼 수 있는지, 파일이 업로드되는지 등 ICE Forensic에 자주 묻는 질문과 활용 사례, AI 에이전트 연결 방법'
    : 'Answers about ICE Forensic: opening dd and E01 disk images, deleted files, YARA, privacy and limits, plus use cases and how to connect an AI agent.';

  return pageMetadata({ locale, route: 'docs', title, description });
}

export default async function DocsPage(props: Props) {
  const params = await props.params;
  const locale = params.locale;

  const markdownData = getMarkdownData(locale, ['about']);

  return <DocsLayout markdownData={markdownData} />;
}
