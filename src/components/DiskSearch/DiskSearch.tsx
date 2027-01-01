'use client';

import ResultGrid, {
  CsvButton,
  FolderButton,
  useGridRows,
} from '@/components/ResultGrid/ResultGrid';
import PictureTile from '@/components/PictureTile/PictureTile';
import { TILE } from '@/components/PictureTile/PictureTile.styles';
import { useOpenRow } from '@/hooks/useOpenRow';
import { useThumbnails } from '@/hooks/useThumbnails';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import Select from '@/components/common/Select/Select';
import { useTranslations } from 'next-intl';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import {
  isSourceOf,
  useDisk,
  useShownPartitionName,
} from '@/contexts/DiskContext/DiskContext';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import { isExporting } from '@/hooks/useDiskExport';
import { useEntryTable } from '@/hooks/useEntryTable';
import { useExportFiles } from '@/hooks/useExportFiles';
import { diskReach } from '@/utils/diskReach';
import { QUERY_PAGE } from '@/utils/findAll';
import { usePatternInput } from '@/hooks/usePatternInput';
import { useCenterView } from '@/contexts/CenterViewContext/CenterViewContext';
import { keepText, useRowSelection } from '@/hooks/useRowSelection';
import {
  accessedDate,
  entryDate,
  contentHints,
  entryLabel,
  entryState,
  mftNumber,
  parentPath,
  skipsDeleted,
  unsearchedPartitions,
  type TimeKey,
} from '@/utils/diskImage';
import { formatBytes, type TimeZoneMode } from '@/utils/formatters';
import { CSV_BOM, csvLines } from '@/utils/report';
import { saveFile } from '@/utils/saveFile';
import type {
  DiskEntry,
  DiskQuery,
  DiskQueryResult,
  DiskQueryRow,
} from '@/types/worker/analysis.worker.types';
import {
  ExportIcon,
  FileIcon,
  FolderIcon,
  ListIcon,
  LockIcon,
  MismatchIcon,
  TilesIcon,
  fileKind,
} from '@/components/DiskIcons/DiskIcons';
import {
  Cell,
  Count,
  HeaderBtn,
  IconBox,
  Row,
} from '@/components/DiskFileList/DiskFileList.styles';
import ContentPanel from './ContentPanel';
import YaraImagePanel from './YaraImagePanel';
import SearchFrame from './SearchFrame';
import {
  Field,
  Mismatch,
  Note,
  SEARCH_COLUMNS,
  TIMELINE_COLUMNS,
} from './DiskSearch.styles';
import { shownName } from '@/utils/shownName';

/** 한 번에 받아 오는 줄 수 */
const PAGE = 200;
/** 브라우저가 그릴 수 있는 높이(파이어폭스 약 1,789만 px) 안에서 보이는 가장 많은 줄 */
const MAX_ROWS = 800_000;
/** 글자를 치는 동안 찾지 않고 기다리는 시간 */
const TYPING_MS = 250;
const KINDS = [
  'all',
  'file',
  'folder',
  'picture',
  'deleted',
  'encrypted',
  'mismatch',
] as const;
const KIND_LABEL = {
  all: 'kindAll',
  file: 'kindFile',
  folder: 'kindFolder',
  picture: 'kindPicture',
  deleted: 'kindDeleted',
  encrypted: 'kindEncrypted',
  mismatch: 'kindMismatch',
} as const;

type Sort = NonNullable<DiskQuery['sort']>;
const MINUTE = 60_000;

/** 기간 칸("2024-05-01T09:30")을 화면의 시간대로 (끝은 그 1분까지 포함) */
const boundary = (value: string, zone: TimeZoneMode, end = false) => {
  const ms = value && Date.parse(zone === 'utc' ? `${value}Z` : value);
  return ms === '' || Number.isNaN(ms) ? undefined : ms + (end ? MINUTE : 0);
};

/** 받아 온 결과 (key: 어느 조건의 결과인지) */
interface Results extends Omit<DiskQueryResult, 'rows'> {
  key: string;
  pages: Record<number, DiskQueryRow[]>;
}

/**
 * 이미지 전체에서 찾기 · 타임라인 (탐색기의 단추로 엶, 파일 목록 창 자리에)
 * 처음 열면 모든 폴더를 읽어 디스크 워커 안에 색인을 만들고, 화면은 보이는 줄만 받아 옴
 */
const DiskSearch: React.FC = () => {
  const { searching } = useDisk();
  const [conditions, setConditions] = useState<Conditions>(INITIAL);
  // 다른 창에 갔다 와도 적던 내용 검색어가 그대로
  const pattern = usePatternInput();
  const [target, setTarget] = useState('');
  const visible = useCenterView().upper === 'search';
  // 단추로 연 때만 이름 칸으로 (탭을 오가다 다시 보일 때는 포커스를 빼앗지 않게)
  const focused = useRef<typeof searching>(null);
  if (!searching) return null;
  const { imageKey, view } = searching;
  const onShow = (panel: HTMLElement | null) => {
    if (!visible || focused.current === searching) return;
    focused.current = searching;
    // 창 안에서 이미지를 바꿨으면 그 칸에 그대로
    if (!panel?.contains(document.activeElement))
      panel
        ?.querySelector<HTMLElement>('input[type=search]')
        ?.focus({ preventScroll: true });
  };
  return (
    // 가렸다 다시 보여도 고른 줄과 스크롤이 남게 가리기만 함
    <div data-panel style={{ display: visible ? 'contents' : 'none' }}>
      {view === 'yara' ? (
        <YaraImagePanel
          imageKey={imageKey}
          target={target}
          setTarget={setTarget}
        />
      ) : view === 'contents' ? (
        <ContentPanel imageKey={imageKey} pattern={pattern} onShow={onShow} />
      ) : (
        <SearchPanel
          imageKey={imageKey}
          view={view}
          conditions={conditions}
          change={(next) => setConditions((prev) => ({ ...prev, ...next }))}
          onShow={onShow}
        />
      )}
    </div>
  );
};

interface Conditions {
  text: string;
  kind: DiskQuery['kind'];
  sort: Sort;
  desc: boolean;
  /** 타임라인의 순서 (찾기의 정렬과 따로) */
  newest: boolean;
  nameTimes: boolean;
  from: string;
  to: string;
  /** 사진·그림을 갤러리로 (아니면 목록) */
  tiles: boolean;
}
const INITIAL: Conditions = {
  text: '',
  kind: 'all',
  sort: 'path',
  desc: false,
  newest: false,
  nameTimes: false,
  from: '',
  to: '',
  tiles: true,
};

const SearchPanel: React.FC<{
  imageKey: string;
  view: DiskQuery['view'];
  conditions: Conditions;
  change: (next: Partial<Conditions>) => void;
  /** 그린 뒤마다 */
  onShow: (panel: HTMLElement | null) => void;
}> = ({ imageKey, view, conditions, change, onShow }) => {
  const t = useTranslations('diskExplorer');
  const { config } = useConfig();
  const { timeZone } = config.ui;
  const { activeData } = useTab();
  const { images, scans, losts, query, exporting, readFile, imageFileName } =
    useDisk();
  const partitionName = useShownPartitionName();
  const panelRef = useRef<HTMLElement>(null);
  useEffect(() => onShow(panelRef.current));
  const image = images.find((i) => i.key === imageKey);
  const scan = scans[imageKey];
  const { kind, sort, desc, newest, nameTimes, from, to } = conditions;
  const timeline = view === 'timeline';
  const pictures = kind === 'picture' && !timeline;
  const tiles = pictures && conditions.tiles;

  const [text, setText] = useState(conditions.text);
  useEffect(() => {
    if (text === conditions.text) return;
    const timer = setTimeout(() => change({ text }), TYPING_MS);
    return () => clearTimeout(timer);
  });

  const q = useMemo<DiskQuery>(
    () => ({
      view,
      text: conditions.text,
      kind,
      timeZone,
      ...(timeline
        ? {
            desc: newest,
            nameTimes,
            from: boundary(from, timeZone),
            to: boundary(to, timeZone, true),
          }
        : { sort, desc }),
    }),
    [
      view,
      conditions.text,
      kind,
      timeZone,
      timeline,
      newest,
      nameTimes,
      from,
      to,
      sort,
      desc,
    ]
  );
  // 잠금을 풀거나 지워진 폴더를 새로 찾았으면 다시 찾음
  // (이미지를 다시 여는 동안에는 앞의 값으로: 보던 자리와 고른 줄이 그대로 남게)
  const reach = useRef('');
  if (image?.info) reach.current = diskReach(image, losts);
  const key = `${imageKey}|${reach.current}|${JSON.stringify(q)}`;

  const [results, setResults] = useState<Results | null>(null);
  // 읽지 못했거나 취소함 (다시 읽기를 누를 때까지 되풀이하지 않게)
  const stopped = scan?.status === 'failed' || scan?.status === 'cancelled';
  const [saving, setSaving] = useState(false);
  const {
    selected: chosen,
    clickRow,
    toggleRow,
    clearRows,
  } = useRowSelection(`${key}|${results?.version}`);
  const table = useEntryTable();
  const exporter = useExportFiles(imageKey);
  const current = results?.key === key ? results : null;
  const count = Math.min(current?.total ?? 0, MAX_ROWS);

  const grid = useGridRows(
    count,
    `${key}|${tiles}`,
    true,
    tiles ? TILE : undefined
  );
  // 잠금을 풀거나 다시 찾으면 같은 경로가 다른 파일일 수 있으므로 새로
  const loader = useThumbnails(tiles ? `${imageKey}|${reach.current}` : null);
  const { cursor, first, last } = grid;

  // 보이는 줄이 든 쪽을 받아 옴 (조건이 바뀌면 첫 쪽부터)
  const asked = useRef(new Set<string>());
  const latestKey = useRef(key);
  latestKey.current = key;
  const ready = !!image?.info;
  const firstPage = Math.floor(first / PAGE);
  const lastPage = Math.floor(Math.max(first, last - 1) / PAGE);
  useEffect(() => {
    if (stopped) asked.current.clear();
    if (!ready || stopped) return;
    for (let page = firstPage; page <= lastPage; page++) {
      const id = `${key}#${page}`;
      if (current?.pages[page] || asked.current.has(id)) continue;
      asked.current.add(id);
      query(imageKey, q, page * PAGE, PAGE)
        .then((data) => {
          // 그사이 조건이 바뀌었으면 버림 (늦게 온 앞 조건의 답이 새 답을 덮지 않게)
          if (!data || latestKey.current !== key) return;
          const { rows, ...summary } = data;
          setResults((prev) => ({
            key,
            ...summary,
            pages: {
              ...(prev?.key === key && prev.version === data.version
                ? prev.pages
                : null),
              [page]: rows,
            },
          }));
        })
        .finally(() => asked.current.delete(id));
    }
  }, [ready, stopped, key, q, firstPage, lastPage, current, query, imageKey]);

  const rowAt = (i: number) => current?.pages[Math.floor(i / PAGE)]?.[i % PAGE];
  const { placeOf, openRow, showInFolder } = useOpenRow(imageKey);
  const { previewPictures } = useCenterView();
  const open = (r?: DiskQueryRow) => {
    if (!r) return;
    if (tiles) previewPictures();
    void openRow(r);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') clearRows();
    else if (e.key === ' ') {
      if (rowAt(cursor) && !timeline) toggleRow(cursor);
    } else return false;
    return true;
  };

  const date = (e: DiskEntry, ms?: number, only?: TimeKey) =>
    ms === undefined
      ? ''
      : (only === 'accessed' ? accessedDate : entryDate)(
          ms,
          config.ui,
          e.local
        );
  const contentName = (e: DiskEntry) =>
    e.content === 'unknown' ? t('contentUnknown') : e.content!.toUpperCase();
  const eventText = (keys: TimeKey[]) =>
    keys.map((k) => t(`events.${k}`)).join(' · ');
  const eventDate = ({ entry, event }: DiskQueryRow) =>
    date(
      entry,
      event!.ms,
      event!.keys.length === 1 ? event!.keys[0] : undefined
    );

  // 암호화됐거나 지원하지 않는 파티션: 그 안의 파일은 찾지 못함
  const unsearched = image?.info ? unsearchedPartitions(image.info) : [];
  // 지워진 파일을 찾지 않는 파티션: 없다는 뜻으로 읽히지 않게
  const noDeleted =
    image?.info?.partitions.filter((p) => skipsDeleted(p.fs)) ?? [];
  const incomplete =
    !!current?.unread ||
    !!current?.cappedAt ||
    (conditions.kind === 'mismatch' && !!current?.unchecked) ||
    unsearched.length > 0;
  /** 고른 줄들 (이어서 골랐으면 아직 받지 않은 줄도 있음) */
  const chosenRows = async () => {
    const out: DiskQueryRow[] = [];
    let page: DiskQueryRow[] = [];
    let start = -1;
    for (const i of [...chosen].sort((a, b) => a - b)) {
      const at = i - (i % QUERY_PAGE);
      if (at !== start) {
        const data = await query(imageKey, q, at, QUERY_PAGE);
        // 색인이 바뀌었으면 같은 번호가 다른 파일일 수 있음: 고른 것을 지우고 새로 보임
        // (그사이 새 답을 이미 받았으면 그것은 그대로: 지우면 다시 묻지 않아 불러오는 중에 멈춤)
        if (!data || data.version !== current?.version) {
          setResults((prev) =>
            prev?.version === current?.version ? null : prev
          );
          return null;
        }
        page = data.rows;
        start = at;
      }
      // 그사이 색인이 바뀌어 없는 줄이면, 말없이 빼지 않고 내보내지 않음
      if (!page[i - at]) return null;
      out.push(page[i - at]);
    }
    return out;
  };
  const exportRows = () =>
    exporter.start(async () => {
      // 폴더는 담을 내용이 없으므로 파일만
      if (!chosen.size)
        return exporter.found(kind === 'all' ? { ...q, kind: 'file' } : q);
      const list = await chosenRows();
      return list && exporter.picked(list);
    });

  const save = async () => {
    if (!current || !image?.info) return;
    setSaving(true);
    try {
      const placeOf = table.placeOf(image.info);
      const parts = [
        CSV_BOM,
        csvLines([
          timeline
            ? [t('time'), t('event'), ...table.place, t('status'), t('mftId')]
            : [...table.place, ...table.details],
        ]),
      ];
      const found = await exporter.found(q);
      // 일부만 저장하지 않음 (이유는 창에 나옴)
      if (!found) return;
      for await (const r of found.rows)
        parts.push(
          csvLines([
            r.event
              ? [
                  table.time(r.event.keys[0], r.event.ms, r.entry.local),
                  eventText(r.event.keys),
                  ...placeOf(r),
                  entryState(r.entry, t),
                  mftNumber(r.entry),
                ]
              : [...placeOf(r), ...table.detailsOf(r)],
          ])
        );
      saveFile(
        new Blob(parts, { type: 'text/csv' }),
        // 빠진 것이 있으면 파일 이름에도 남김
        `${imageFileName(imageKey)}-${view}${incomplete ? '-incomplete' : ''}.csv`
      );
    } catch (error) {
      // 읽다가 실패하면 저장하지 않음 (이유는 창에 나옴)
      console.error('[DiskSearch] CSV not saved:', error);
    } finally {
      setSaving(false);
    }
  };

  const columns: {
    label: string;
    sort?: Sort;
    right?: boolean;
    wide?: boolean;
    mid?: boolean;
  }[] = timeline
    ? [
        { label: t('time') },
        { label: t('event') },
        { label: t('name') },
        { label: t('where'), wide: true },
        { label: t('size'), right: true, wide: true },
      ]
    : [
        { label: t('name'), sort: 'name' },
        { label: t('where'), sort: 'path' },
        { label: t('size'), sort: 'size', right: true, mid: true },
        { label: t('modified'), sort: 'modified', wide: true },
        { label: t('created'), sort: 'created', wide: true },
      ];
  const layout = timeline ? TIMELINE_COLUMNS : SEARCH_COLUMNS;
  const running = scan?.status === 'running';

  const cells = (r: DiskQueryRow) => {
    const { entry } = r;
    const type = fileKind(entry.name);
    const name = (
      <Cell key="name" role="gridcell" data-name>
        <IconBox $kind={entry.dir ? 'folder' : type}>
          {entry.dir ? <FolderIcon /> : <FileIcon kind={type} />}
        </IconBox>
        <span>{shownName(entry.name)}</span>
        {entry.encrypted && <LockIcon size={11} />}
        {entry.mismatch && (
          <Mismatch>
            <MismatchIcon size={11} />
            {contentName(entry)}
          </Mismatch>
        )}
      </Cell>
    );
    const where = (
      <Cell
        key="where"
        role="gridcell"
        $muted
        data-wide={timeline || undefined}
      >
        <span>{shownName(parentPath(entry.path))}</span>
      </Cell>
    );
    const size = (
      <Cell
        key="size"
        role="gridcell"
        $right
        $muted
        data-wide={timeline || undefined}
        data-mid={!timeline || undefined}
      >
        {entry.dir ? '' : formatBytes(entry.size)}
      </Cell>
    );
    return r.event
      ? [
          <Cell key="time" role="gridcell">
            {/* 칸이 좁아 잘리면 잘렸다는 표시를 (날짜만 남아 다른 값으로 읽히지 않게) */}
            <span>{eventDate(r)}</span>
          </Cell>,
          <Cell key="event" role="gridcell" $muted>
            <span>{eventText(r.event.keys)}</span>
          </Cell>,
          name,
          where,
          size,
        ]
      : [
          name,
          where,
          size,
          <Cell key="modified" role="gridcell" $muted data-wide>
            {date(entry, entry.modified)}
          </Cell>,
          <Cell key="created" role="gridcell" $muted data-wide>
            {date(entry, entry.created)}
          </Cell>,
        ];
  };

  return (
    <SearchFrame
      imageKey={imageKey}
      view={view}
      panelRef={panelRef}
      actions={
        <>
          {current && (
            <Count>
              {t('items', { count: current.total })}
              {chosen.size > 0 &&
                ` · ${t('chosenCount', { count: chosen.size.toLocaleString() })}`}
            </Count>
          )}
          {pictures && (
            <HeaderBtn
              type="button"
              title={t(tiles ? 'showList' : 'showTiles')}
              aria-label={t(tiles ? 'showList' : 'showTiles')}
              onClick={() => change({ tiles: !tiles })}
            >
              {tiles ? <ListIcon /> : <TilesIcon />}
            </HeaderBtn>
          )}
          {!timeline && (
            <HeaderBtn
              type="button"
              title={t(chosen.size ? 'exportChosen' : 'exportFound')}
              aria-label={t(chosen.size ? 'exportChosen' : 'exportFound')}
              disabled={
                !current?.total ||
                isExporting(exporting) ||
                (kind === 'folder' && !chosen.size)
              }
              onClick={exportRows}
            >
              <ExportIcon />
            </HeaderBtn>
          )}
          <CsvButton disabled={!current?.total || saving} onClick={save} />
        </>
      }
      controls={
        <>
          <Field
            type="search"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t('searchName')}
            aria-label={t('searchName')}
          />
          <Select
            label={t('kind')}
            value={kind}
            options={KINDS.map((k) => ({ value: k, label: t(KIND_LABEL[k]) }))}
            onChange={(k) => change({ kind: k })}
          />
          {timeline && (
            <>
              {(['from', 'to'] as const).map((k) => (
                <label key={k}>
                  {t(k)}
                  <Field
                    type="datetime-local"
                    value={conditions[k]}
                    onChange={(e) => change({ [k]: e.target.value })}
                  />
                </label>
              ))}
              <label>
                <input
                  type="checkbox"
                  checked={nameTimes}
                  onChange={(e) => change({ nameTimes: e.target.checked })}
                />
                {t('nameTimes')}
              </label>
            </>
          )}
        </>
      }
    >
      {current && unsearched.length > 0 && (
        <Note $bad>
          {t('unsearched', { names: unsearched.map(partitionName).join(', ') })}
        </Note>
      )}
      {kind === 'deleted' && noDeleted.length > 0 && (
        <Note>
          {t('noDeletedIn', { names: noDeleted.map(partitionName).join(', ') })}
        </Note>
      )}
      {!!current?.unread && (
        <Note $bad>{t('scanUnread', { count: current.unread })}</Note>
      )}
      {!!current?.cappedAt && (
        <Note $bad>
          {t('scanCapped', { count: current.cappedAt.toLocaleString() })}
        </Note>
      )}
      {current && current.total > MAX_ROWS && (
        <Note>{t('rowsCapped', { count: MAX_ROWS.toLocaleString() })}</Note>
      )}
      {current && kind === 'picture' && <Note>{t('pictureNote')}</Note>}
      {current && kind === 'mismatch' && (
        <Note>
          {t('mismatchNote')}
          {current.unchecked > 0 &&
            ` ${t('uncheckedNote', { count: current.unchecked.toLocaleString() })}`}
        </Note>
      )}
      {!!current?.omitted && (
        <Note>{t('omitted', { count: current.omitted.toLocaleString() })}</Note>
      )}
      {current?.local &&
        (timeline || ['modified', 'created'].includes(sort)) && (
          <Note>{t('localMixed')}</Note>
        )}

      <ResultGrid
        id="disk-found"
        label={t(view)}
        rows={grid}
        count={count}
        multiselectable={!timeline}
        columns={columns.map((c, i) => {
          const by = timeline ? i === 0 : c.sort === sort;
          return {
            ...c,
            sorted: by,
            desc: timeline ? newest : desc,
            onSort:
              timeline && i > 0
                ? undefined
                : () =>
                    change(
                      timeline
                        ? { newest: !newest }
                        : { sort: c.sort, desc: by && !desc }
                    ),
          };
        })}
        layout={layout}
        empty={
          !current
            ? !stopped && !running && t('loading')
            : count
              ? undefined
              : t('noMatch')
        }
        onOpen={() => open(rowAt(cursor))}
        onBack={() => {
          const row = rowAt(cursor);
          if (row) showInFolder(row);
        }}
        onKey={onKey}
        renderRow={(i) => {
          const r = rowAt(i);
          if (tiles)
            return r ? (
              <PictureTile
                key={i}
                id={`disk-found-${i}`}
                row={r}
                loader={loader}
                read={(row) => readFile(imageKey, row)}
                aria-selected={chosen.has(i)}
                aria-label={entryLabel(r.entry, t)}
                title={[
                  entryLabel(r.entry, t),
                  shownName(r.entry.path),
                  `${formatBytes(r.entry.size)} · ${date(r.entry, r.entry.modified)}`,
                  ...contentHints(r.entry, t),
                ].join('\n')}
                $cursor={i === cursor}
                $chosen={chosen.has(i)}
                $active={isSourceOf(activeData?.diskSource, placeOf(r))}
                onMouseDown={keepText}
                onClick={(ev) => {
                  grid.pick(i);
                  clickRow(i, ev);
                }}
                onDoubleClick={() => open(r)}
              >
                <FolderButton onClick={() => showInFolder(r)} />
              </PictureTile>
            ) : (
              <span key={i} role="gridcell" />
            );
          if (!r)
            return (
              <Row key={i} role="row" aria-rowindex={i + 2} $columns={layout} />
            );
          const { entry } = r;
          const label = entryLabel(entry, t);
          return (
            <Row
              key={i}
              id={`disk-found-${i}`}
              role="row"
              aria-rowindex={i + 2}
              aria-selected={timeline ? i === cursor : chosen.has(i)}
              aria-label={label}
              title={[
                label,
                shownName(entry.path),
                r.event && `${eventDate(r)} ${eventText(r.event.keys)}`,
                ...contentHints(entry, t),
                entry.mismatch &&
                  t('mismatchHint', { type: contentName(entry) }),
              ]
                .filter(Boolean)
                .join('\n')}
              $columns={layout}
              $cursor={i === cursor}
              $chosen={chosen.has(i)}
              $active={isSourceOf(activeData?.diskSource, placeOf(r))}
              $deleted={entry.deleted}
              $dim={fileKind(entry.name) === 'system'}
              onMouseDown={keepText}
              onClick={(ev) => {
                grid.pick(i);
                if (!timeline) clickRow(i, ev);
              }}
              onDoubleClick={() => open(r)}
            >
              {cells(r)}
              <FolderButton onClick={() => showInFolder(r)} />
            </Row>
          );
        }}
      />
    </SearchFrame>
  );
};

export default DiskSearch;
