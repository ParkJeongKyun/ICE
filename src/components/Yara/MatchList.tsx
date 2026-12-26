import React from 'react';
import { useTranslations } from 'next-intl';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import type { YaraMatch } from '@/types/yara';
import { shortOffset } from '@/utils/formatters';
import { Matches, Places, RuleMeta, RuleName } from './Yara.styles';

/** 문자열 하나에서 보여 주는 위치 수 */
const SHOWN = 20;

/** 일치한 규칙들: 이름, 설명, 문자열마다 찾은 위치 */
const MatchList: React.FC<{
  matches: YaraMatch[];
  onJump: (offset: number, length: number) => void;
}> = ({ matches, onJump }) => {
  const t = useTranslations('yara');
  const { config } = useConfig();
  return (
    <Matches aria-label={t('matches')}>
      {matches.map((m, i) => (
        <li key={i}>
          <RuleName>
            {m.rule}
            <small>{[m.source, ...m.tags].join(' · ')}</small>
          </RuleName>
          {m.meta.slice(0, 6).map(([key, value], k) => (
            <RuleMeta key={k}>
              {key}: {value}
            </RuleMeta>
          ))}
          {m.strings.map((s, k) => (
            <Places key={k}>
              <span>{s.id}</span>
              {s.places.slice(0, SHOWN).map((p) => (
                <button
                  key={p.offset}
                  type="button"
                  onClick={() => onJump(p.offset, p.length)}
                >
                  {shortOffset(p.offset, config.ui.numberBase)}
                </button>
              ))}
              {s.places.length > SHOWN && (
                <span>
                  {t(s.capped ? 'morePlacesCapped' : 'morePlaces', {
                    count: s.places.length - SHOWN,
                  })}
                </span>
              )}
            </Places>
          ))}
          {!m.strings.length && <RuleMeta>{t('conditionOnly')}</RuleMeta>}
        </li>
      ))}
    </Matches>
  );
};

export default MatchList;
