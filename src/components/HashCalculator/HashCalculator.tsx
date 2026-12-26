'use client';

import React, { useState } from 'react';
import styled from 'styled-components';
import { useTranslations } from 'next-intl';
import Collapse from '@/components/common/Collapse/Collapse';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import { useProcess } from '@/contexts/ProcessContext/ProcessContext';
import { useWorker } from '@/contexts/WorkerContext/WorkerContext';
import type { HashType } from '@/types/worker/hash.worker.types';
import type { TabKey } from '@/types';
import eventBus from '@/types/eventBus';
import FlopyIcon from '@/components/common/Icons/FlopyIcon';
import XIcon from '@/components/common/Icons/XIcon';
import Tooltip from '@/components/common/Tooltip/Tooltip';
import { copyText } from '@/utils/copyText';

const HASH_TYPES: HashType[] = ['sha256', 'sha512', 'md5', 'sha1'];

const HashCalculator: React.FC = () => {
  const t = useTranslations();
  const { activeKey, activeData } = useTab();
  const { isHashProcessing } = useProcess();
  const { hashManager } = useWorker();
  // 탭마다 계산한 해시 (탭의 파일은 바뀌지 않음)
  const [results, setResults] = useState<
    Record<TabKey, Partial<Record<HashType, string>>>
  >({});
  const [calculating, setCalculating] = useState<HashType | null>(null);
  const current = results[activeKey];

  const calculate = async (hashType: HashType) => {
    if (!activeData?.file) {
      eventBus.emit('toast', { code: 'NO_FILE_SELECTED' });
      return;
    }
    const type = hashType.toUpperCase();
    const done = t('calculateHash.success', { type });
    if (current?.[hashType]) {
      eventBus.emit('toast', {
        code: 'HASH_CALCULATION_SUCCESS',
        message: done,
      });
      return;
    }
    if (!hashManager) return;
    setCalculating(hashType);
    try {
      const { data, stats } = await hashManager.execute('PROCESS_HASH', {
        file: activeData.file,
        hashType,
      });
      setResults((prev) => ({
        ...prev,
        [activeKey]: { ...prev[activeKey], [hashType]: data.hash },
      }));
      eventBus.emit('toast', {
        code: 'HASH_CALCULATION_SUCCESS',
        message: done,
        stats,
      });
    } catch (error) {
      // 실패와 취소는 WorkerContext가 알림
      console.warn(`[HashCalculator] ${type} not calculated:`, error);
    } finally {
      setCalculating(null);
    }
  };
  // 북마크가 계산하던 해시까지 그만두지 않게 이 칸의 것만
  const cancel = () =>
    hashManager?.cancel('HASH_CANCELLED', (p) => 'hashType' in p);

  return (
    <Collapse title={t('calculateHash.title')} open>
      <HashDiv>
        <HashButtonContainer>
          {HASH_TYPES.map((hashType) => (
            <Tooltip
              key={hashType}
              text={
                calculating === hashType
                  ? t('calculateHash.cancelTooltip')
                  : t('calculateHash.calculateTooltip', {
                      type: hashType.toUpperCase(),
                    })
              }
            >
              <HashButton
                onClick={() =>
                  calculating === hashType ? cancel() : calculate(hashType)
                }
                disabled={
                  (isHashProcessing || !activeData) && calculating !== hashType
                }
                $isCalculating={calculating === hashType}
                aria-label={
                  calculating === hashType
                    ? t('calculateHash.cancelTooltip')
                    : t('calculateHash.calculateTooltip', {
                        type: hashType.toUpperCase(),
                      })
                }
              >
                {calculating === hashType ? (
                  <XIcon width={12} height={12} />
                ) : (
                  hashType.toUpperCase()
                )}
              </HashButton>
            </Tooltip>
          ))}
        </HashButtonContainer>

        {current && (
          <HashResultsContainer>
            {HASH_TYPES.map(
              (hashType) =>
                current[hashType] && (
                  <HashResultItem key={hashType}>
                    <HashLabel>{hashType.toUpperCase()}</HashLabel>
                    <HashValueContainer>
                      <HashValueText>{current[hashType]}</HashValueText>
                      <Tooltip text={t('common.copy')}>
                        <CopyButton
                          onClick={() => copyText(current[hashType]!)}
                          aria-label={t('common.copy')}
                        >
                          <FlopyIcon width={12} height={12} />
                        </CopyButton>
                      </Tooltip>
                    </HashValueContainer>
                  </HashResultItem>
                )
            )}
          </HashResultsContainer>
        )}
      </HashDiv>
    </Collapse>
  );
};

const HashDiv = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const HashButtonContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
  gap: 5px;
`;

const HashButton = styled.button<{
  $isCalculating?: boolean;
}>`
  width: 100%;
  min-height: 12px;
  padding: 4px 8px;
  background: transparent;
  border: 1px solid var(--main-line-color);
  border-radius: 4px;
  color: ${(props) =>
    props.$isCalculating ? 'var(--ice-main-color)' : 'var(--main-color)'};
  cursor: pointer;
  font-size: 0.7rem;
  font-weight: ${(props) => (props.$isCalculating ? '600' : '400')};
  transition: all 0.15s ease;
  display: flex;
  align-items: center;
  justify-content: center;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  &:hover:not(:disabled) {
    border-color: var(--ice-main-color);
    color: var(--ice-main-color);
  }
`;

const HashResultsContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0px;
`;

const HashResultItem = styled.div`
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 5px 0;
  border-bottom: 1px solid var(--main-line-color);

  &:first-child {
    border-top: 1px solid var(--main-line-color);
  }
`;

const HashLabel = styled.div`
  flex-shrink: 0;
  width: 45px;
  font-size: 0.65rem;
  font-weight: 500;
  color: var(--main-color);
  text-transform: uppercase;
  opacity: 0.7;
`;

const HashValueContainer = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  gap: 4px;
`;

const HashValueText = styled.div`
  flex: 1;
  font-size: 0.65rem;
  color: var(--main-color);
  word-break: break-all;
  text-align: left;
`;

const CopyButton = styled.button`
  padding: 2px 4px;
  background: transparent;
  border: none;
  cursor: pointer;
  color: var(--main-color);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease;
  flex-shrink: 0;
  opacity: 0.6;

  &:hover {
    opacity: 1;
    color: var(--ice-main-color);
  }
`;

export default React.memo(HashCalculator);
