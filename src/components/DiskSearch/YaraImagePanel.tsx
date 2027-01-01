'use client';

import ResultGrid, {
  CsvButton,
  FolderButton,
  useGridRows,
} from '@/components/ResultGrid/ResultGrid';
import { useOpenRow } from '@/hooks/useOpenRow';
import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { InlineButton } from '@/components/InfoCollapse/InfoCollapse.styles';
import MatchList from '@/components/Yara/MatchList';
import YaraRules from '@/components/Yara/YaraRules';
import {
  Cell,
  Count,
  Row,
} from '@/components/DiskFileList/DiskFileList.styles';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import { useDisk } from '@/contexts/DiskContext/DiskContext';
import { useYara } from '@/contexts/YaraContext/YaraContext';
import { useEntryTable } from '@/hooks/useEntryTable';
import { useExportFiles } from '@/hooks/useExportFiles';
import { useShowRange } from '@/hooks/useShowRange';
import type { DiskQueryRow } from '@/types/worker/analysis.worker.types';
import { entryLabel, parentPath } from '@/utils/diskImage';
import { diskReach } from '@/utils/diskReach';
import { CSV_BOM, csvLines } from '@/utils/report';
import { saveFile } from '@/utils/saveFile';
import { useFollowRow } from '@/hooks/useVirtualRows';
import SearchFrame from './SearchFrame';
import {
  Field,
  Note,
  YARA_COLUMNS,
  RulesBox,
  YaraBox,
} from './DiskSearch.styles';
import { shownName } from '@/utils/shownName';

/** 이미지 안의 파일들을 YARA 규칙으로 검사 */
const YaraImagePanel: React.FC<{
  imageKey: string;
  /** 검사할 파일을 고르는 이름·경로 (비우면 모두) */
  target: string;
  setTarget: (target: string) => void;
}> = ({ imageKey, target, setTarget }) => {
  const t = useTranslations('yara');
  const tDisk = useTranslations('diskExplorer');
  const { config } = useConfig();
  const { images, losts, imageFileName } = useDisk();
  const { ready, imageScans, scanImage, cancelImage } = useYara();
  const { found } = useExportFiles(imageKey);
  const table = useEntryTable();
  const showRange = useShowRange();
  const image = images.find((i) => i.key === imageKey);
  const scan = imageScans[imageKey];
  const [run, setRun] = useState(0);
  const hits = scan?.hits ?? [];
  const running = scan?.status === 'running';
  // 검사한 뒤에 잠금을 풀거나 삭제된 폴더를 찾아 파일이 늘어남
  const outdated =
    !!scan && !!image?.info && scan.reach !== diskReach(image, losts);
  const grid = useGridRows(hits.length, `${imageKey}|${run}`);
  useFollowRow(grid, hits, (h) => h.matches);
  const { cursor } = grid;
  const chosen = hits[cursor] as (typeof hits)[number] | undefined;

  const start = () => {
    setRun(run + 1);
    void scanImage(imageKey, target, () =>
      found({
        view: 'search',
        text: target,
        kind: 'file',
        sort: 'path',
        timeZone: config.ui.timeZone,
      })
    );
  };
  const { openRow, showInFolder } = useOpenRow(imageKey);
  const open = async (row: DiskQueryRow, offset?: number, length = 1) => {
    const tab = await openRow(row);
    if (tab && offset !== undefined) await showRange(tab, offset, length);
  };

  const incomplete =
    !!scan &&
    (scan.status !== 'done' ||
      scan.incomplete ||
      outdated ||
      scan.skipped.length > 0);
  const save = () => {
    if (!image?.info || !scan) return;
    const place = table.placeOf(image.info);
    const lines = csvLines([
      [
        ...table.place,
        t('rule'),
        t('ruleFile'),
        t('strings'),
        t('result'),
        ...table.details,
        t('targetColumn'),
      ],
      ...scan.hits.flatMap(({ row, matches }) =>
        matches.map((m) => [
          ...place(row),
          m.rule,
          m.source,
          m.strings
            .map(
              (s) =>
                `${s.id}: ${s.places.map((p) => p.offset).join(' ')}${s.capped ? ' …' : ''}`
            )
            .join('; '),
          t('matched'),
          ...table.detailsOf(row),
          scan.target,
        ])
      ),
      // 검사하지 못한 파일도 이유와 함께 남김
      ...scan.skipped.map(({ row, problem }) => [
        ...place(row),
        '',
        '',
        '',
        t(`problems.${problem}`),
        ...table.detailsOf(row),
        scan.target,
      ]),
    ]);
    saveFile(
      new Blob([CSV_BOM, lines], { type: 'text/csv' }),
      `${imageFileName(imageKey)}-yara${incomplete ? '-incomplete' : ''}.csv`
    );
  };

  return (
    <SearchFrame
      imageKey={imageKey}
      view="yara"
      actions={
        <>
          {scan && <Count>{tDisk('items', { count: hits.length })}</Count>}
          <CsvButton
            disabled={running || !(hits.length || scan?.skipped.length)}
            onClick={save}
          />
        </>
      }
      controls={
        <>
          <Field
            type="search"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            placeholder={t('target')}
            aria-label={t('target')}
          />
          {running ? (
            <InlineButton onClick={() => cancelImage(imageKey)}>
              {t('cancel')}
            </InlineButton>
          ) : (
            <InlineButton disabled={!ready || !image?.info} onClick={start}>
              {t('scanFiles')}
            </InlineButton>
          )}
        </>
      }
    >
      <RulesBox>
        <YaraRules />
      </RulesBox>
      {scan && scan.target !== target && (
        <Note>
          {scan.target
            ? tDisk('resultsOf', { query: scan.target })
            : t('resultsOfAll')}
        </Note>
      )}
      {running && (
        <Note role="status">
          {scan.total
            ? t('progress', {
                done: scan.done.toLocaleString(),
                total: scan.total.toLocaleString(),
              })
            : t('collecting')}
        </Note>
      )}
      {scan?.status === 'done' && (
        <Note>
          {t('finished', {
            total: (scan.done - scan.skipped.length).toLocaleString(),
            count: hits.length.toLocaleString(),
          })}
        </Note>
      )}
      {scan?.status === 'cancelled' && (
        <Note $bad>
          {t('cancelled', {
            done: scan.done.toLocaleString(),
            total: scan.total.toLocaleString(),
          })}
        </Note>
      )}
      {scan?.status === 'failed' && <Note $bad>{t('scanFailed')}</Note>}
      {!!scan?.skipped.length && (
        <Note $bad>
          {t('skipped', { count: scan.skipped.length.toLocaleString() })}
        </Note>
      )}
      {scan?.incomplete && <Note $bad>{t('incomplete')}</Note>}
      {outdated && <Note $bad>{t('outdated')}</Note>}

      <ResultGrid
        id="disk-yara"
        label={tDisk('yara')}
        rows={grid}
        count={hits.length}
        columns={[
          { label: tDisk('name') },
          { label: t('rule') },
          { label: tDisk('where'), mid: true },
        ]}
        layout={YARA_COLUMNS}
        empty={
          hits.length
            ? undefined
            : t(scan ? (running ? 'noneYet' : 'none') : 'imageAbout')
        }
        onOpen={() => chosen && void open(chosen.row)}
        onBack={() => chosen && showInFolder(chosen.row)}
        renderRow={(i) => {
          const { row, matches } = hits[i];
          const names = matches.map((m) => m.rule).join(', ');
          return (
            <Row
              key={i}
              id={`disk-yara-${i}`}
              role="row"
              aria-rowindex={i + 2}
              aria-selected={i === cursor}
              title={`${shownName(row.entry.path)}\n${names}`}
              $columns={YARA_COLUMNS}
              $cursor={i === cursor}
              $deleted={row.entry.deleted}
              onMouseDown={(e) => e.detail > 1 && e.preventDefault()}
              onClick={() => grid.pick(i)}
              onDoubleClick={() => open(row)}
            >
              <Cell role="gridcell" data-name>
                <span>{shownName(row.entry.name)}</span>
              </Cell>
              <Cell role="gridcell">
                <span>{names}</span>
              </Cell>
              <Cell role="gridcell" $muted data-mid>
                <span>{shownName(parentPath(row.entry.path))}</span>
              </Cell>
              <FolderButton onClick={() => showInFolder(row)} />
            </Row>
          );
        }}
      >
        {/* 고른 줄이 있을 때만 (처음에는 결과 줄이 자리를 다 쓰게) */}
        {chosen && grid.detail && (
          <YaraBox>
            <Note>
              {entryLabel(
                { ...chosen.row.entry, name: chosen.row.entry.path },
                tDisk
              )}
            </Note>
            <MatchList
              matches={chosen.matches}
              onJump={(offset, length) => void open(chosen.row, offset, length)}
            />
          </YaraBox>
        )}
        {hits.length > 0 && <Note>{t('caution')}</Note>}
      </ResultGrid>
    </SearchFrame>
  );
};

export default YaraImagePanel;
