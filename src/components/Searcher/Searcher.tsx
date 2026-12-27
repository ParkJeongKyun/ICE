'use client';

import React, { useCallback, useEffect, useRef } from 'react';
import Select from '@/components/common/Select/Select';
import { useTranslations } from 'next-intl';
import Collapse from '@/components/common/Collapse/Collapse';
import IconButton from '@/components/common/Btn/IconButton';
import XIcon from '@/components/common/Icons/XIcon';
import ChevronLeftIcon from '@/components/common/Icons/ChevronLeftIcon';
import ChevronRightIcon from '@/components/common/Icons/ChevronRightIcon';
import SearchIcon from '@/components/common/Icons/SearchIcon';
import { InlineButton } from '@/components/InfoCollapse/InfoCollapse.styles';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import { useProcess } from '@/contexts/ProcessContext/ProcessContext';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import { useJumpToOffset } from '@/hooks/useJumpToOffset';
import { usePatternInput, type PatternKind } from '@/hooks/usePatternInput';
import type { SearchMatch } from '@/utils/byteSearch';
import { SEARCH_INPUT_ID } from '@/constants/ids';
import { shortOffset } from '@/utils/formatters';
import { matchText } from '@/utils/matchText';
import {
  CaseButton,
  Hint,
  Row,
  Rows,
  SearchData,
  SearchDiv,
  SearchInput,
  SearchLabel,
  SearchResultBar,
} from './Searcher.styles';
import { useSearch } from './useSearch';

const Searcher: React.FC = () => {
  const t = useTranslations('searcher');
  const { config } = useConfig();
  const { activeData } = useTab();
  const { isAnalysisProcessing } = useProcess();
  const jump = useJumpToOffset();
  const pattern = usePatternInput();
  const { kind, input, matchCase, patterns, problem, id } = pattern;

  const show = useCallback((m: SearchMatch) => jump(m.index, m.length), [jump]);
  const { result, searching, search, select, clear, cancel } = useSearch(show);

  // 연 파일이 없어도 검색어는 미리 적을 수 있음
  const ready = !!activeData && !!patterns && !isAnalysisProcessing;

  const run = () => {
    if (ready) void search({ query: input, id, patterns });
  };
  // 대소문자 구분을 바꾸면 보이던 결과도 바뀐 조건으로 다시 찾음 (결과가 조건과 다르게 남지 않게)
  const caseBefore = useRef(matchCase);
  useEffect(() => {
    if (caseBefore.current === matchCase) return;
    caseBefore.current = matchCase;
    // 텍스트로 찾은 결과만 (Hex로 찾은 결과는 대소문자와 상관없으므로 그대로)
    if (!result?.id.startsWith('text:')) return;
    // 다시 찾을 수 없으면 조건이 다른 결과를 남기지 않음
    if (ready) run();
    else clear();
  });
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
    // 같은 검색어로 다시 누르면 다음 (Shift: 이전) 결과로
    if (result?.id === id && result.matches.length)
      select(result.current + (e.shiftKey ? -1 : 1));
    else run();
  };

  // 지금 결과가 목록 안에 보이게
  const rows = useRef<HTMLUListElement>(null);
  useEffect(() => {
    rows.current
      ?.querySelector('[aria-current="true"]')
      ?.scrollIntoView({ block: 'nearest' });
  }, [result]);

  return (
    <Collapse title={t('title')} open>
      <SearchDiv>
        <SearchLabel>{t('typeLabel')}</SearchLabel>
        <SearchData>
          <Select<PatternKind>
            variant="line"
            label={t('typeLabel')}
            value={kind}
            options={[
              { value: 'text', label: t('textOption') },
              { value: 'hex', label: t('hexOption') },
            ]}
            onChange={pattern.setKind}
          />
        </SearchData>
      </SearchDiv>
      <SearchDiv>
        <SearchLabel>{t('searchLabel')}</SearchLabel>
        <SearchData style={{ display: 'flex' }}>
          <SearchInput
            id={SEARCH_INPUT_ID}
            value={input}
            onChange={(e) => pattern.setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={pattern.placeholder}
            readOnly={searching}
            spellCheck={false}
            autoComplete="off"
            aria-label={t('searchLabel')}
            aria-invalid={!!problem}
            aria-describedby="search-hint"
          />
          {kind === 'text' && (
            <CaseButton
              aria-pressed={matchCase}
              aria-label={t('matchCase')}
              title={t('matchCase')}
              // 찾는 중에는 검색어처럼 조건도 그대로
              disabled={searching}
              onClick={() => pattern.setMatchCase(!matchCase)}
            >
              Aa
            </CaseButton>
          )}
          {searching ? (
            <IconButton label={t('cancelTooltip')} onClick={cancel}>
              <XIcon width={16} height={16} />
            </IconButton>
          ) : (
            <IconButton
              label={t('searchTooltip')}
              disabled={!ready}
              onClick={run}
            >
              <SearchIcon width={16} height={16} />
            </IconButton>
          )}
        </SearchData>
      </SearchDiv>
      <Hint id="search-hint" $bad={!!problem}>
        {pattern.hint}
      </Hint>

      {(searching || result) && (
        <SearchResultBar>
          <span role="status">
            {searching
              ? t('searching')
              : result &&
                (result.matches.length
                  ? t(result.next ? 'countMore' : 'count', {
                      current: result.current + 1,
                      count: result.matches.length,
                      query: result.query,
                    })
                  : t('none', { query: result.query }))}
          </span>
          {result && (
            <div>
              <IconButton
                label={t('prevTooltip')}
                disabled={result.matches.length < 2}
                onClick={() => select(result.current - 1)}
              >
                <ChevronLeftIcon width={16} height={16} />
              </IconButton>
              <IconButton
                label={t('nextTooltip')}
                disabled={result.matches.length < 2}
                onClick={() => select(result.current + 1)}
              >
                <ChevronRightIcon width={16} height={16} />
              </IconButton>
              <IconButton label={t('resetTooltip')} onClick={clear}>
                <XIcon height={16} width={16} />
              </IconButton>
            </div>
          )}
        </SearchResultBar>
      )}
      {!!result?.matches.length && (
        <Rows ref={rows} aria-label={t('results')}>
          {result.matches.map((m, i) => {
            const { before, match, after } = matchText(m);
            return (
              <li key={`${m.index}:${m.encoding}`}>
                <Row
                  aria-current={i === result.current}
                  onClick={() => select(i)}
                >
                  <span>{shortOffset(m.index, config.ui.numberBase)}</span>
                  <span>
                    <span>{before}</span>
                    <mark>{match}</mark>
                    <span>{after}</span>
                  </span>
                  {m.encoding !== 'hex' && <small>{m.encoding}</small>}
                </Row>
              </li>
            );
          })}
        </Rows>
      )}
      {result?.next && (
        <InlineButton
          disabled={isAnalysisProcessing}
          style={{ marginTop: 6 }}
          onClick={() => search(result, result)}
        >
          {t('more')}
        </InlineButton>
      )}
    </Collapse>
  );
};

export default React.memo(Searcher);
