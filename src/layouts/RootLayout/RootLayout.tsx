'use client';

import React, { useState, useEffect } from 'react';
import Logo from '@/components/common/Icons/Logo/Logo';
import USFlagIcon from '@/components/common/Icons/USFlagIcon';
import KRFlagIcon from '@/components/common/Icons/KRFlagIcon';
import PlayCircleIcon from '@/components/common/Icons/PlayCircleIcon';
import ShieldCheckIcon from '@/components/common/Icons/ShieldCheckIcon';
import ClockIcon from '@/components/common/Icons/ClockIcon';
import InfoCircleIcon from '@/components/common/Icons/InfoCircleIcon';
import ForensicInterviewCard from '@/layouts/AboutLayout/ForensicInterviewCard/ForensicInterviewCard';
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
  Tagline,
  SectionLabel,
  LangRow,
  LangBtn,
  LangBtnHint,
  LangFeedbackHint,
  Divider,
  FeatureList,
  FeatureItem,
  FeatureDot,
  FeatureLabel,
  FeatureDesc,
  AboutText,
  FlagIconWrap,
  PreviewImg,
  HeaderLeft,
  HeaderLink,
  HeroLogoWrap,
  BtnZone,
} from './RootLayout.styles';

const FEATURES: { label: string; desc: string }[] = [
  {
    label: 'Hex Viewer',
    desc: 'Visualize any file as hex + ASCII side-by-side. Jump to any offset, select ranges, and inspect raw bytes without installing anything.',
  },
  {
    label: 'Disk Image Explorer',
    desc: 'Browse partitions, folders and deleted files inside dd and E01 images (NTFS, FAT, exFAT, ext4, HFS+, APFS), search the whole image, and build a timeline.',
  },
  {
    label: 'EXIF Analyzer',
    desc: 'Extract embedded metadata from JPEG, PNG, TIFF, and HEIC images — GPS coordinates, camera model, shutter speed, and more.',
  },
  {
    label: 'Hash Calculator',
    desc: 'Compute MD5, SHA-1, SHA-256, and SHA-512 digests and check an E01 image against the hashes recorded at acquisition.',
  },
  {
    label: 'File Header Analysis',
    desc: 'Identify the true file type by inspecting magic bytes — catches files whose extensions have been spoofed.',
  },
  {
    label: 'Notes & Reports',
    desc: 'Keep case notes, bookmark files and byte ranges with their hashes, and export an HTML or CSV report.',
  },
];

const RootLayout: React.FC = () => {
  const [browserLang, setBrowserLang] = useState<'ko' | 'en' | null>(null);

  useEffect(() => {
    setBrowserLang(navigator.language.startsWith('ko') ? 'ko' : 'en');
  }, []);

  return (
    <PageLayout>
      <PageHeader>
        <HeaderLeft>
          <Logo showText />
          <BtnZone>
            <HeaderLink
              href="/en/docs"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Docs"
              title="Docs"
            >
              Docs
            </HeaderLink>
            <HeaderLink
              href="/en/about"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Developer"
              title="Developer"
            >
              Developer
            </HeaderLink>
          </BtnZone>
        </HeaderLeft>
        <HeaderLinks />
      </PageHeader>

      <PageContent>
        <PageInner>
          <HeroSection>
            <HeroLogoWrap>
              <Logo showText size={38} textSize={38} />
            </HeroLogoWrap>
            <BadgeRow>
              <Badge>
                <PlayCircleIcon width={11} height={11} />
                100% Client-Side
              </Badge>
              <Badge>
                <ShieldCheckIcon width={11} height={11} />
                No Data Upload
              </Badge>
              <Badge>
                <ClockIcon width={11} height={11} />
                Free &amp; Open Source
              </Badge>
            </BadgeRow>
            <Tagline as="h1">
              Browser-based digital forensics — no install, no account required.
            </Tagline>
          </HeroSection>

          <Divider />

          <SectionLabel as="h2">Select language / 언어 선택</SectionLabel>
          <LangRow>
            <LangBtn
              as="a"
              href="/en"
              $recommended={browserLang === 'en'}
              onClick={() => {
                localStorage.setItem('user-locale', 'en');
              }}
            >
              <FlagIconWrap>
                <USFlagIcon width={32} height={21} />
              </FlagIconWrap>
              English
              <LangBtnHint>Start →</LangBtnHint>
            </LangBtn>
            <LangBtn
              as="a"
              href="/ko"
              $recommended={browserLang === 'ko'}
              onClick={() => {
                localStorage.setItem('user-locale', 'ko');
              }}
            >
              <FlagIconWrap>
                <KRFlagIcon width={32} height={21} />
              </FlagIconWrap>
              한국어
              <LangBtnHint>시작하기 →</LangBtnHint>
            </LangBtn>
          </LangRow>
          <LangFeedbackHint>
            <a
              href={`${process.env.NEXT_PUBLIC_GITHUB_ISSUES_URL}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <InfoCircleIcon width={14} height={14} />
              Don&apos;t see your language? Let us know
            </a>
          </LangFeedbackHint>

          <Divider />

          <PreviewImg
            src="/images/sample/sample_en.webp"
            alt="ICE Forensic Interface Preview"
            width={500}
            height={234}
            fetchPriority="high"
          />

          <Divider />

          <SectionLabel as="h2">Featured Interview</SectionLabel>
          <ForensicInterviewCard
            title="JeongKyun Park, Information Security Student And Independent Developer, Korea Cyber University"
            date="17th March 2026"
            description="From Navy CERT to building ICE-Forensic, JeongKyun Park shares how a passion for uncovering the truth through system traces is driving his transition into digital forensics."
            imageAlt="Interview with JeongKyun Park"
            readMoreText="Read More"
            sourceLabel="Interviewed at"
            sourceName="Forensic Focus"
            sourceIconAlt="Forensic Focus icon"
          />

          <Divider />

          <SectionLabel as="h2">Tools</SectionLabel>
          <FeatureList>
            {FEATURES.map((f) => (
              <FeatureItem key={f.label}>
                <FeatureDot>▸</FeatureDot>
                <div>
                  <FeatureLabel>{f.label}</FeatureLabel>
                  <FeatureDesc>{f.desc}</FeatureDesc>
                </div>
              </FeatureItem>
            ))}
          </FeatureList>

          <Divider />

          <AboutText>
            ICE Forensic is a fully client-side toolkit — all processing happens
            in your browser. Your files are never uploaded to any server.
          </AboutText>
          <AboutText style={{ marginBottom: 0 }}>
            Built for security researchers, forensics analysts, and developers
            who need quick, reliable file inspection without installing
            heavyweight software.
          </AboutText>
        </PageInner>
      </PageContent>

      <Footer />
    </PageLayout>
  );
};

export default RootLayout;
