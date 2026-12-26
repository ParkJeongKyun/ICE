import React from 'react';
import CoffeeIcon from '@/components/common/Icons/CoffeeIcon';
import HeartIcon from '@/components/common/Icons/HeartIcon';
import IssueIcon from '@/components/common/Icons/IssueIcon';
import { COPYRIGHT } from '@/constants/site';
import {
  Copyright,
  CopyrightWrap,
  FooterDivider,
  FooterLink,
  FooterLinks,
  HeaderDivider,
  HeaderRight,
  LinkLabelText,
  PageFooter,
  ReportLink,
  SponsorLink,
} from './PageFrame.styles';

/** 언어를 고르기 전의 페이지(언어 선택, 404)가 함께 쓰는 위쪽 링크 */
export const HeaderLinks: React.FC = () => (
  <HeaderRight>
    <HeaderDivider />
    <SponsorLink
      href={process.env.NEXT_PUBLIC_GITHUB_SPONSORS_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Sponsor"
    >
      <HeartIcon width={13} height={13} color="var(--ice-main-color-love)" />
      <LinkLabelText>Sponsor</LinkLabelText>
    </SponsorLink>
    <HeaderDivider />
    <SponsorLink
      href={process.env.NEXT_PUBLIC_KOFI_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Buy me a coffee"
    >
      <CoffeeIcon width={13} height={13} color="var(--ice-main-color-love)" />
      <LinkLabelText>Ko-fi</LinkLabelText>
    </SponsorLink>
    <HeaderDivider />
    <ReportLink
      href={process.env.NEXT_PUBLIC_GITHUB_ISSUES_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Report issue"
    >
      <IssueIcon width={13} height={13} color="var(--ice-main-color)" />
      <LinkLabelText>Report</LinkLabelText>
    </ReportLink>
  </HeaderRight>
);

/** 언어를 고르기 전의 페이지가 함께 쓰는 아래쪽 */
export const Footer: React.FC = () => (
  <PageFooter>
    <CopyrightWrap>
      <Copyright>{COPYRIGHT}</Copyright>
    </CopyrightWrap>
    <FooterDivider />
    <FooterLinks>
      <FooterLink href="/en/privacy" target="_blank" rel="noopener noreferrer">
        Privacy Policy (EN)
      </FooterLink>
      <FooterDivider />
      <FooterLink href="/ko/privacy" target="_blank" rel="noopener noreferrer">
        개인정보 처리방침 (KO)
      </FooterLink>
    </FooterLinks>
  </PageFooter>
);
