'use client';

import React, { useState } from 'react';
import {
  Container,
  Card,
  Copyright,
  LogoContainer,
  TabBar,
  TabButton,
  TabContents,
  TabContent,
  TabContentTitle,
  IntroContainer,
} from './DocsLayout.styles';
import PreviewFaqUseCases from '@/components/Home/PreviewFaqUseCases';
import { useTranslations } from 'next-intl';
import { Link } from '@/locales/routing';
import Logo from '@/components/common/Icons/Logo/Logo';
import ICEMarkDown from '@/components/markdown';
import LocaleSwitcher from '@/components/LocaleSwitcher/LocaleSwitcher';
import { COPYRIGHT } from '@/constants/site';
import { VisuallyHiddenH1 } from '@/layouts/MainLayout/MainLayout.styles';

interface DocsLayoutProps {
  markdownData?: { [key: string]: string };
}

const DocsLayout: React.FC<DocsLayoutProps> = ({ markdownData = {} }) => {
  const t = useTranslations();
  const [activeTab, setActiveTab] = useState<string>('intro');

  const tabs = [
    { key: 'intro', label: t('docs.intro') },
    { key: 'about', label: t('docs.about') },
  ];

  return (
    <Container as="main">
      <VisuallyHiddenH1>{t('docs.title')}</VisuallyHiddenH1>
      <Card>
        <LogoContainer>
          <Link href="/" aria-label={t('home.homepage')}>
            <Logo showText size={38} textSize={38} />
          </Link>
          <LocaleSwitcher />
        </LogoContainer>
        <TabBar>
          {tabs.map((tab) => (
            <TabButton
              key={tab.key}
              $active={activeTab === tab.key}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
            </TabButton>
          ))}
        </TabBar>
        <TabContents>
          <TabContent $active={activeTab === 'intro'}>
            <TabContentTitle>{t('docs.intro')}</TabContentTitle>
            <IntroContainer>
              <PreviewFaqUseCases />
            </IntroContainer>
          </TabContent>
          <TabContent $active={activeTab === 'about'}>
            <TabContentTitle>{t('docs.about')}</TabContentTitle>
            <ICEMarkDown defaultText={markdownData.about || ''} />
          </TabContent>
        </TabContents>
        <Copyright>{COPYRIGHT}</Copyright>
      </Card>
    </Container>
  );
};

export default DocsLayout;
