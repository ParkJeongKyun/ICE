'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import Tooltip from '@/components/common/Tooltip/Tooltip';
import { useDisk } from '@/contexts/DiskContext/DiskContext';
import { hasStoredHash } from '@/utils/diskImage';
import { useVerificationText } from '@/hooks/useVerificationText';
import {
  CellBodyDiv,
  CellHeaderDiv,
  ContentDiv,
  InlineButton,
  VerifyResult,
} from '../InfoCollapse.styles';

/**
 * E01 무결성 검증: 디스크 전체의 MD5·SHA1을 계산해 취득할 때 기록한 값과 비교
 * (큰 이미지는 오래 걸리므로 눌렀을 때만)
 */
const EwfVerify: React.FC<{ imageKey: string }> = ({ imageKey }) => {
  const t = useTranslations('diskExplorer');
  const { images, verifications, verify, cancelVerify } = useDisk();
  const text = useVerificationText();
  const state = verifications[imageKey];
  // 기록된 해시가 없으면 오래 읽기 전에 알림 (해시를 따로 적어 두었으면 계산만 해서 견줌)
  const comparable = hasStoredHash(
    images.find((i) => i.key === imageKey)?.info?.info
  );
  const again = (
    <InlineButton onClick={() => verify(imageKey)}>
      {!comparable
        ? t('verifyHashOnly')
        : state
          ? t('verifyAgain')
          : t('verifyRun')}
    </InlineButton>
  );

  const result = () => {
    switch (state?.status) {
      case undefined:
        return comparable ? (
          again
        ) : (
          <>
            <span>{t('verifyNoHash')}</span>
            {again}
          </>
        );
      case 'running':
        return (
          <>
            <span>{t('verifyRunning', { percent: state.percent })}</span>
            <InlineButton onClick={() => cancelVerify(imageKey)}>
              {t('verifyCancel')}
            </InlineButton>
          </>
        );
      case 'failed':
        return (
          <>
            <VerifyResult $bad>{text(state)}</VerifyResult>
            {again}
          </>
        );
      default:
        return (
          <VerifyResult $bad={state.status === 'mismatch'}>
            {text(state)}
          </VerifyResult>
        );
    }
  };

  return (
    <>
      <ContentDiv>
        <CellHeaderDiv>
          <Tooltip text={t('verifyHint')}>{t('verify')}</Tooltip>
        </CellHeaderDiv>
        <CellBodyDiv role="status">{result()}</CellBodyDiv>
      </ContentDiv>
      {state && 'md5' in state && (
        <>
          <ContentDiv>
            <CellHeaderDiv>{t('md5Now')}</CellHeaderDiv>
            <CellBodyDiv>{state.md5}</CellBodyDiv>
          </ContentDiv>
          <ContentDiv>
            <CellHeaderDiv>{t('sha1Now')}</CellHeaderDiv>
            <CellBodyDiv>{state.sha1}</CellBodyDiv>
          </ContentDiv>
        </>
      )}
    </>
  );
};

export default EwfVerify;
