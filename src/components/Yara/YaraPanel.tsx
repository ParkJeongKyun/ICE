'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import Collapse from '@/components/common/Collapse/Collapse';
import { InlineButton } from '@/components/InfoCollapse/InfoCollapse.styles';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import { useYara } from '@/contexts/YaraContext/YaraContext';
import { useJumpToOffset } from '@/hooks/useJumpToOffset';
import MatchList from './MatchList';
import { Message } from './Yara.styles';
import YaraRules from './YaraRules';

/** 지금 탭의 파일을 YARA 규칙으로 검사 (쓸 때만 펼침: 검색과 데이터 검사 사이의 자리를 덜 차지하게) */
const YaraPanel: React.FC = () => {
  const t = useTranslations('yara');
  const { activeKey, activeData } = useTab();
  const { ready, rules, tabScans, scanTab, cancelTab } = useYara();
  const jump = useJumpToOffset();
  const scan = tabScans[activeKey];
  return (
    <Collapse title={t('title')}>
      <YaraRules />
      {!rules.length && <Message>{t('about')}</Message>}
      {ready && (
        <div style={{ marginTop: 6, textAlign: 'left' }}>
          {scan?.status === 'running' ? (
            <InlineButton onClick={() => cancelTab(activeKey)}>
              {t('cancel')}
            </InlineButton>
          ) : (
            <InlineButton
              disabled={!activeData}
              onClick={() => scanTab(activeKey, activeData.file)}
            >
              {t('scanFile')}
            </InlineButton>
          )}
        </div>
      )}
      {scan && (
        <Message role="status" $bad={scan.status === 'problem'}>
          {scan.status === 'running'
            ? t('scanning')
            : scan.status === 'problem'
              ? t(`problems.${scan.problem}`)
              : scan.matches.length
                ? t('found', { count: scan.matches.length })
                : t('none')}
        </Message>
      )}
      {scan?.status === 'done' && scan.matches.length > 0 && (
        <>
          <MatchList matches={scan.matches} onJump={jump} />
          <Message>{t('caution')}</Message>
        </>
      )}
    </Collapse>
  );
};

export default YaraPanel;
