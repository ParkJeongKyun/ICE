'use client';

import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { useTranslations } from 'next-intl';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import { useDisk, useCrumbs } from '@/contexts/DiskContext/DiskContext';
import { isZip, looksLikeDiskImage } from '@/utils/diskImage';
import { shownName } from '@/utils/shownName';

const Bar = styled.nav`
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 2px 8px;
  font-size: 0.72rem;
  color: var(--main-color-reverse);
  border-bottom: 1px solid var(--main-line-color);
  white-space: nowrap;
  overflow-x: auto;
`;

const Crumb = styled.button`
  border: none;
  background: none;
  padding: 0 2px;
  font: inherit;
  color: inherit;
  /* 이름의 공백을 합치지 않음 (적힌 그대로) */
  white-space: pre;
  cursor: pointer;

  &:hover {
    color: var(--ice-main-color);
  }

  &:last-child {
    color: var(--main-color);
  }
`;

const AddBtn = styled.button`
  margin-left: 6px;
  padding: 1px 8px;
  border: 1px solid var(--ice-main-color);
  border-radius: 3px;
  background: none;
  font: inherit;
  color: var(--ice-main-color);
  cursor: pointer;

  &:hover {
    background: var(--main-hover-color);
  }
`;

/**
 * 탭 위 줄 (헥스 뷰어 바로 위)
 * - 디스크 이미지에서 연 파일: 경로 (VS Code 경로 표시처럼) 이미지 › 파티션 › 폴더 › 파일,
 *   누르면 왼쪽 탐색기에서 그 자리까지 펼침
 * - 디스크 이미지 파일인데 탐색기에 없으면: '안의 파일 보기' 단추
 *   (자동 추가를 끈 경우, 이미지 안에서 꺼낸 디스크 이미지는 경로 끝에)
 */
const DiskBreadcrumb: React.FC = () => {
  const t = useTranslations('diskExplorer');
  const { activeData } = useTab();
  const { reveal, addImage, imageFor, insideOf, autoAdd, autoHandled } =
    useDisk();
  const crumbsOf = useCrumbs();
  const source = activeData?.diskSource;

  // 경로가 넘치면 끝(지금 파일)이 보이게 (앞의 이미지·파티션 이름이 가려짐)
  const barRef = useRef<HTMLElement>(null);
  const path = source?.entry.path;
  useEffect(() => {
    const bar = barRef.current;
    if (!bar || !path) return;
    const toEnd = () => (bar.scrollLeft = bar.scrollWidth);
    toEnd();
    const observer = new ResizeObserver(toEnd);
    observer.observe(bar);
    return () => observer.disconnect();
  }, [path]);

  // 디스크 이미지처럼 보이는지 (앞 1KB만 확인)
  const file = activeData?.file;
  const [isDiskImage, setIsDiskImage] = useState<false | 'zip' | 'disk'>(false);
  useEffect(() => {
    let cancelled = false;
    setIsDiskImage(false);
    if (file)
      isZip(file)
        .then(
          async (zip) =>
            (zip && 'zip') || ((await looksLikeDiskImage(file)) && 'disk')
        )
        .then((kind) => !cancelled && setIsDiskImage(kind))
        .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [file]);

  // 탐색기에 없는 디스크 이미지 (이미지 안에서 꺼낸 디스크 이미지는 자동으로 넣지 않으므로 늘 단추)
  // 자동 추가가 곧 넣을 파일이면 잠깐 보였다 사라지지 않게 기다림
  const canAdd =
    isDiskImage &&
    !!file &&
    !imageFor({ file }) &&
    // 탐색기에서 이미 펼침 (탭의 것과 File이 다름)
    !(source && insideOf({ ...source, path: source.entry.path })) &&
    !(autoAdd && !source && !autoHandled(file));
  const addBtn = canAdd && (
    <AddBtn
      type="button"
      title={t(isDiskImage === 'zip' ? 'openZipHint' : 'openHint')}
      onClick={() => {
        addImage(file);
        // 안에서 꺼낸 것이면 그 자리에 펼쳐지므로 보이게
        if (source) reveal({ ...source, path: source.entry.path }, false);
      }}
    >
      {t('open')}
    </AddBtn>
  );

  const detected = t(isDiskImage === 'zip' ? 'detectedZip' : 'detected');

  if (!source) {
    if (!canAdd) return null;
    return (
      <Bar aria-label={detected}>
        <span>{detected}</span>
        {addBtn}
      </Bar>
    );
  }

  const crumbs = crumbsOf(
    { ...source, path: source.entry.path },
    source.imageName,
    source.partitionInfo
  );

  return (
    <Bar ref={barRef} aria-label={shownName(source.entry.path)}>
      {crumbs.map((c, i) => (
        <React.Fragment key={i}>
          {i > 0 && <span aria-hidden>›</span>}
          {/* 마지막 칸은 파일: 그 파일이 든 폴더까지만 펼침 */}
          <Crumb onClick={() => reveal(c.place, i < crumbs.length - 1)}>
            {shownName(c.label)}
          </Crumb>
        </React.Fragment>
      ))}
      {addBtn}
    </Bar>
  );
};

export default DiskBreadcrumb;
