'use client';

import React from 'react';
import Logo from '@/components/common/Icons/Logo/Logo';
import CircleDotIcon from '@/components/common/Icons/CircleDotIcon';
import { Footer, HeaderLinks } from '@/layouts/PageFrame/PageFrame';
import {
  PageLayout,
  PageHeader,
  HeroSection,
  BadgeRow,
  Badge,
} from '@/layouts/PageFrame/PageFrame.styles';
import {
  PageContent,
  PageInner,
  ErrorCode,
  ErrorTitle,
  ErrorDesc,
  ErrorActions,
  BtnPrimary,
  ReportIssueLink,
} from './NotFoundLayout.styles';

const NotFoundLayout: React.FC = () => {
  return (
    <PageLayout>
      <PageHeader>
        <Logo showText />
        <HeaderLinks />
      </PageHeader>

      <PageContent>
        <PageInner>
          <HeroSection>
            <ErrorCode>404</ErrorCode>
            <BadgeRow>
              <Badge>
                <CircleDotIcon width={11} height={11} />
                Page Not Found
              </Badge>
            </BadgeRow>
            <ErrorTitle id="nf-title">
              We couldn&apos;t find that page.
            </ErrorTitle>
            <ErrorDesc>
              The page you&apos;re looking for doesn&apos;t exist or may have
              been moved. Try returning to the homepage.
            </ErrorDesc>
            <ErrorActions>
              <BtnPrimary onClick={() => (window.location.href = '/')}>
                Back to home
              </BtnPrimary>
            </ErrorActions>
            <ReportIssueLink
              href={process.env.NEXT_PUBLIC_GITHUB_ISSUES_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Report an issue
            </ReportIssueLink>
          </HeroSection>
        </PageInner>
      </PageContent>

      <Footer />
    </PageLayout>
  );
};

export default NotFoundLayout;
