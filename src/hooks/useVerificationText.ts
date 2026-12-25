import { useCallback } from 'react';
import { useTranslations } from 'next-intl';
import type { DiskVerification } from '@/utils/diskImage';

/** 끝난 E01 무결성 검증의 결과 문장 (파일 정보 칸과 보고서) */
export function useVerificationText() {
  const t = useTranslations('diskExplorer');
  return useCallback(
    (state: Exclude<DiskVerification, { status: 'running' }>) => {
      if (state.status === 'failed') return t('verifyFailed');
      const hashes = state.compared.join(', ');
      const text = {
        match: t('verifyMatch', { hashes }),
        mismatch: t('verifyMismatch', { hashes }),
        noHash: t('verifyNoHash'),
      }[state.status];
      return state.damaged ? `${text}. ${t('verifyDamaged')}` : text;
    },
    [t]
  );
}
