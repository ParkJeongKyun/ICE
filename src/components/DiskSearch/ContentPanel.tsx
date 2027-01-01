'use client';

import ResultGrid, {
  CsvButton,
  FolderButton,
  useGridRows,
} from '@/components/ResultGrid/ResultGrid';
import { useOpenRow } from '@/hooks/useOpenRow';
import React, { useEffect, useRef } from 'react';
import Select from '@/components/common/Select/Select';
import { useTranslations } from 'next-intl';
import { InlineButton } from '@/components/InfoCollapse/InfoCollapse.styles';
import { CaseButton } from '@/components/Searcher/Searcher.styles';
import {
  Cell,
  Count,
  Row,
} from '@/components/DiskFileList/DiskFileList.styles';
import { HintBtn } from '@/components/DiskTree/DiskTree.styles';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import {
  useDisk,
  useShownPartitionName,
} from '@/contexts/DiskContext/DiskContext';
import type { ContentRow } from '@/hooks/useDiskContent';
import type { PatternInput, PatternKind } from '@/hooks/usePatternInput';
import { useShowRange } from '@/hooks/useShowRange';
import { entryState, unsearchedPartitions } from '@/utils/diskImage';
import { formatBytes, formatOffset, shortOffset } from '@/utils/formatters';
import { matchText } from '@/utils/matchText';
import { CSV_BOM, csvLines } from '@/utils/report';
import { saveFile } from '@/utils/saveFile';
import PeekBox from './PeekBox';
import { useFollowRow } from '@/hooks/useVirtualRows';
import SearchFrame from './SearchFrame';
import { CONTENT_COLUMNS, ContentText, Field, Note } from './DiskSearch.styles';
import { shownName } from '@/utils/shownName';

/** 디스크 이미지 전체의 내용에서 찾기 (지워진 자리와 빈 곳까지) */
const ContentPanel: React.FC<{
  imageKey: string;
  pattern: PatternInput;
  /** 그린 뒤마다 */
  onShow: (panel: HTMLElement | null) => void;
}> = ({ imageKey, pattern, onShow }) => {
  const t = useTranslations('diskExplorer');
  const tSearch = useTranslations('searcher');
  const { config } = useConfig();
  const {
    images,
    contents,
    findContent,
    cancelContent,
    showFile,
    imageFileName,
  } = useDisk();
  const partitionName = useShownPartitionName();
  const showRange = useShowRange();
  const { kind, matchCase, patterns, problem } = pattern;
  const panelRef = useRef<HTMLElement>(null);
  useEffect(() => onShow(panelRef.current));

  const image = images.find((i) => i.key === imageKey);
  const found = contents[imageKey];
  const rows = found?.rows ?? [];
  const busy = found?.status === 'reading' || found?.status === 'locating';
  const grid = useGridRows(rows.length, `${imageKey}|${found?.id}`);
  useFollowRow(grid, rows, (r) => r.match);
  const { cursor } = grid;
  const chosen = rows[cursor] as ContentRow | undefined;

  const zip = image?.info?.format === 'zip';

  const start = () => {
    if (patterns && !busy && image?.info)
      void findContent(imageKey, {
        query: pattern.input,
        id: pattern.id,
        patterns,
      });
  };

  const { openRow, showInFolder } = useOpenRow(imageKey);
  /** 파일 내용 안의 위치 (레코드·남은 자리·압축된 바이트면 없음) */
  const inFile = ({ owner: o }: ContentRow) =>
    o && !o.inRecord && !o.slack && !o.packed ? o.offset : undefined;
  /** 이미지 파일의 그 자리에는 암호화된 값이 있음 (어느 파일인지 찾기 전에도 알 수 있게 자리로 봄) */
  const isUnlocked = (at: number) =>
    image?.info?.partitions.some(
      (p) => p.unlocked && at >= p.start && at < p.start + p.size
    );
  const open = async (r?: ContentRow) => {
    if (!r) return;
    const at = inFile(r);
    // 파일의 내용이 아닌 자리 (어느 파일에도 들지 않음, 파일 슬랙, MFT 레코드 안, 압축된 바이트):
    // 원시 이미지는 이미지 파일의 그 자리가 곧 디스크의 그 자리이므로 그리로
    // (잠금을 푼 볼륨은 아래의 미리보기로)
    if (
      at === undefined &&
      r.disk !== undefined &&
      image?.info?.format === 'raw' &&
      !isUnlocked(r.disk)
    ) {
      const shown = await showFile(image.file);
      if (shown) await showRange(shown, r.disk, r.match.length);
      return;
    }
    // E01은 파일이 압축된 그릇이라 헥스로 갈 수 없음: 주인 파일이 있으면 열고, 자리는 아래의 미리보기로
    if (!r.owner) return;
    const tab = await openRow(r.owner);
    if (tab && at !== undefined) await showRange(tab, at, r.match.length);
  };
  const unread = found ? found.failed + found.unread : 0;
  /** 모든 파일을 확인했음 (아니면 주인 없는 자리도 파일 밖이라고 할 수 없음) */
  const checked = found?.status === 'done' && unread === 0;
  /** 파일이면 경로, 아니면 그 자리의 쓰임 */
  const where = (r: ContentRow) => {
    if (r.owner) return shownName(r.owner.entry.path);
    if (!r.spot) return t(busy ? 'locating' : 'use_unknown');
    return t(
      r.spot.use === 'used' && !checked ? 'use_unsure' : `use_${r.spot.use}`
    );
  };
  const detail = (r: ContentRow) =>
    [
      r.owner?.inRecord && t('ownerRecord'),
      r.owner?.slack && t('ownerSlack'),
      r.owner?.packed && t('ownerPacked'),
      r.disk === undefined && !zip && t('inFileContent'),
      r.owner && entryState(r.owner.entry, t),
    ]
      .filter(Boolean)
      .join(', ');
  const partitionOf = (r: ContentRow) => {
    const index = r.owner?.partition ?? r.spot?.partition;
    const p = image?.info?.partitions.find((x) => x.index === index);
    return p ? partitionName(p) : '';
  };
  const textOf = (r: ContentRow) => {
    const { before, match, after } = matchText(r.match);
    return before + match + after;
  };
  const offsetText = (n: number) => formatOffset(n, config.ui.numberBase);
  /** 어디인지 빠짐없이 (좁은 화면에서는 표의 칸이 잘리므로) */
  const about = (r: ContentRow) => {
    const at = inFile(r);
    return [
      [partitionOf(r), where(r)].filter(Boolean).join(' › '),
      at !== undefined && `${t('fileOffset')} ${offsetText(at)}`,
      detail(r),
    ]
      .filter(Boolean)
      .join(' · ');
  };

  // 파일을 읽지 못하는 파티션: 디스크에 적힌 그대로만 찾음
  const rawOnly = image?.info ? unsearchedPartitions(image.info) : [];
  // 복호화해 찾으므로 평문으로 남은 자리의 내용은 찾지 못함
  const mixed = image?.info?.partitions.filter((p) => p.mixed) ?? [];
  // 끝까지 찾지 않았거나 읽지 못한 곳이 있음
  const incomplete =
    !!found &&
    (found.status !== 'done' ||
      !!found.next ||
      found.damaged > 0 ||
      unread > 0 ||
      found.capped ||
      rawOnly.length > 0 ||
      mixed.length > 0);
  /** 멈춘 자리부터 이어서 */
  const resume = found?.next && (
    <HintBtn type="button" onClick={() => findContent(imageKey, found, found)}>
      {t('contentMoreButton')}
    </HintBtn>
  );
  const save = () => {
    if (!image || !found) return;
    const lines = csvLines([
      [
        t('diskOffset'),
        t('partitionColumn'),
        t('where'),
        t('fileOffset'),
        t('status'),
        t('encoding'),
        t('contentText'),
        t('query'),
      ],
      ...rows.map((r) => [
        r.disk,
        partitionOf(r),
        where(r),
        inFile(r),
        detail(r),
        r.match.encoding,
        textOf(r),
        found.query,
      ]),
    ]);
    saveFile(
      new Blob([CSV_BOM, lines], { type: 'text/csv' }),
      `${imageFileName(imageKey)}-content${incomplete ? '-incomplete' : ''}.csv`
    );
  };

  return (
    <SearchFrame
      imageKey={imageKey}
      view="contents"
      panelRef={panelRef}
      actions={
        <>
          {found && <Count>{t('items', { count: rows.length })}</Count>}
          <CsvButton disabled={!rows.length || busy} onClick={save} />
        </>
      }
      controls={
        <>
          <Select<PatternKind>
            label={tSearch('typeLabel')}
            value={kind}
            options={[
              { value: 'text', label: tSearch('textOption') },
              { value: 'hex', label: tSearch('hexOption') },
            ]}
            onChange={pattern.setKind}
          />
          <Field
            type="search"
            value={pattern.input}
            onChange={(e) => pattern.setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.nativeEvent.isComposing) start();
            }}
            spellCheck={false}
            placeholder={pattern.placeholder}
            aria-label={t(zip ? 'contentSearchZip' : 'contentSearch')}
            aria-invalid={!!problem}
          />
          {kind === 'text' && (
            <CaseButton
              aria-pressed={matchCase}
              aria-label={tSearch('matchCase')}
              title={tSearch('matchCase')}
              onClick={() => pattern.setMatchCase(!matchCase)}
            >
              Aa
            </CaseButton>
          )}
          {busy ? (
            <InlineButton onClick={() => cancelContent(imageKey)}>
              {t('scanCancel')}
            </InlineButton>
          ) : (
            <InlineButton disabled={!patterns || !image?.info} onClick={start}>
              {t('contentStart')}
            </InlineButton>
          )}
        </>
      }
    >
      {pattern.hint && <Note $bad={!!problem}>{pattern.hint}</Note>}
      {found && found.id !== pattern.id && (
        <Note>{t('resultsOf', { query: found.query })}</Note>
      )}
      {busy && (
        <Note role="status">
          {t(
            found.status === 'reading' ? 'contentReading' : 'contentLocating',
            { percent: found.percent, count: rows.length.toLocaleString() }
          )}
        </Note>
      )}
      {(found?.status === 'cancelled' || found?.status === 'failed') && (
        <Note $bad>
          {t(found.status === 'failed' ? 'contentFailed' : 'contentStopped')}
          {resume}
        </Note>
      )}
      {!!found?.damaged && (
        <Note $bad>
          {t('contentDamaged', { size: formatBytes(found.damaged) })}
        </Note>
      )}
      {unread > 0 && (
        <Note $bad>
          {t('contentUnread', { count: unread.toLocaleString() })}
        </Note>
      )}
      {found && rawOnly.length > 0 && (
        <Note $bad>
          {t('contentRawOnly', {
            names: rawOnly.map(partitionName).join(', '),
          })}
        </Note>
      )}
      {found && mixed.length > 0 && (
        <Note $bad>
          {t('contentMixed', { names: mixed.map(partitionName).join(', ') })}
        </Note>
      )}
      {found?.capped && <Note $bad>{t('contentCapped')}</Note>}
      {found?.status === 'done' &&
        (found.next ? (
          <Note $bad>
            {t('contentMore', { count: rows.length.toLocaleString() })}
            {resume}
          </Note>
        ) : (
          <Note>{t(zip ? 'contentLimitsZip' : 'contentLimits')}</Note>
        ))}

      <ResultGrid
        id="disk-content"
        label={t('contents')}
        rows={grid}
        count={rows.length}
        columns={[
          { label: t(zip ? 'fileOffset' : 'diskOffset') },
          { label: t('contentText') },
          { label: t('where') },
          { label: t('encoding'), wide: true },
        ]}
        layout={CONTENT_COLUMNS}
        empty={
          !found
            ? t(zip ? 'contentAboutZip' : 'contentAbout')
            : rows.length
              ? undefined
              : !busy && t('noMatch')
        }
        onOpen={() => void open(chosen)}
        onBack={() => chosen?.owner && showInFolder(chosen.owner)}
        renderRow={(i) => {
          const r = rows[i];
          const { before, match, after } = matchText(r.match);
          const more = detail(r);
          const offset = zip ? inFile(r) : r.disk;
          return (
            <Row
              key={i}
              id={`disk-content-${i}`}
              role="row"
              aria-rowindex={i + 2}
              aria-selected={i === cursor}
              title={`${textOf(r)}\n${about(r)}`}
              $columns={CONTENT_COLUMNS}
              $cursor={i === cursor}
              onMouseDown={(e) => e.detail > 1 && e.preventDefault()}
              onClick={() => grid.pick(i)}
              onDoubleClick={() => open(r)}
            >
              <Cell role="gridcell" $muted>
                {/* 칸이 좁아 잘리면 잘렸다는 표시를 (끝자리가 빠져 다른 오프셋으로 읽히지 않게) */}
                <span>
                  {offset === undefined
                    ? '-'
                    : shortOffset(offset, config.ui.numberBase)}
                </span>
              </Cell>
              <Cell role="gridcell">
                <ContentText>
                  {before.slice(-10)}
                  <mark>{match}</mark>
                  {after}
                </ContentText>
              </Cell>
              <Cell role="gridcell" $muted>
                <span>
                  {where(r)}
                  {more && ` (${more})`}
                </span>
              </Cell>
              <Cell role="gridcell" $muted data-wide>
                {r.match.encoding}
              </Cell>
              {r.owner && (
                <FolderButton onClick={() => showInFolder(r.owner!)} />
              )}
            </Row>
          );
        }}
      >
        {/* 고른 줄이 있을 때만 (처음에는 결과 줄이 자리를 다 쓰게) */}
        {image && chosen && grid.detail && (
          <>
            <Note>{about(chosen)}</Note>
            {chosen.disk !== undefined && (
              <PeekBox
                imageKey={imageKey}
                name={shownName(image.file.name)}
                offset={chosen.disk}
                length={chosen.match.length}
              />
            )}
          </>
        )}
      </ResultGrid>
    </SearchFrame>
  );
};

export default ContentPanel;
