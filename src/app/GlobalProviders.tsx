'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { HexViewerCacheProvider } from '@/contexts/HexViewerCacheContext/HexViewerCacheContext';
import { ProcessProvider } from '@/contexts/ProcessContext/ProcessContext';
import { RefProvider } from '@/contexts/RefContext/RefContext';
import { TabDataProvider } from '@/contexts/TabDataContext/TabDataContext';
import { WorkerProvider } from '@/contexts/WorkerContext/WorkerContext';
import { ConfigProvider } from '@/contexts/ConfigContext/ConfigContext';
import { CenterViewProvider } from '@/contexts/CenterViewContext/CenterViewContext';
import { DiskProvider } from '@/contexts/DiskContext/DiskContext';
import { BookmarkProvider } from '@/contexts/BookmarkContext/BookmarkContext';
import { YaraProvider } from '@/contexts/YaraContext/YaraContext';
import StyledComponentsRegistry from '@/app/[locale]/StyledComponentsRegistry';
import { routing } from '@/locales/routing';

// WASM/Worker가 필요한 페이지: 메인 페이지(/ko, /en)와 언어 선택 페이지(/, 엔진 미리 받기)
// 그 외 페이지(소개, 문서, 개인정보, 404)는 엔진을 받지 않음
const ENGINE_PATHS = ['/', ...routing.locales.map((locale) => `/${locale}`)];

export default function GlobalProviders({
  children,
}: {
  children: React.ReactNode;
}) {
  // /ko.html, /ko/, /index.html 처럼 직접 들어와도 같은 페이지로 봄
  const pathname = usePathname()
    .replace(/\/index\.html$/, '/')
    .replace(/\.html$/, '')
    .replace(/(.)\/$/, '$1');
  const isLightPage = !ENGINE_PATHS.includes(pathname);

  if (isLightPage) {
    return (
      <ConfigProvider>
        <StyledComponentsRegistry>{children}</StyledComponentsRegistry>
      </ConfigProvider>
    );
  }

  return (
    <ConfigProvider>
      <ProcessProvider>
        <WorkerProvider>
          <TabDataProvider>
            <RefProvider>
              {/* 디스크 탐색기: 탭·워커와 같은 곳에 두어 언어를 바꿔(페이지가 다시 그려져도) 열린 이미지가 그대로 */}
              <DiskProvider>
                <CenterViewProvider>
                  <YaraProvider>
                    <BookmarkProvider>
                      <HexViewerCacheProvider>
                        <StyledComponentsRegistry>
                          {children}
                        </StyledComponentsRegistry>
                      </HexViewerCacheProvider>
                    </BookmarkProvider>
                  </YaraProvider>
                </CenterViewProvider>
              </DiskProvider>
            </RefProvider>
          </TabDataProvider>
        </WorkerProvider>
      </ProcessProvider>
    </ConfigProvider>
  );
}
