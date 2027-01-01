'use client';

import ResultGrid, {
  RowButton,
  useGridRows,
} from '@/components/ResultGrid/ResultGrid';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import {
  isSourceOf,
  placeKey,
  useDisk,
  useCrumbs,
  type DiskPlace,
} from '@/contexts/DiskContext/DiskContext';
import { formatBytes } from '@/utils/formatters';
import {
  accessedDate,
  compareTime,
  entryDate,
  contentHints,
  entryLabel,
  isPartial,
  mftNumber,
  parentPath,
  fsName,
  looksFormatted,
  skipsDeleted,
} from '@/utils/diskImage';
import { canFindLost, lostKey } from '@/hooks/useDiskLost';
import LostFolders, { LostButton } from './LostFolders';
import DiskPane from '@/components/DiskPane/DiskPane';
import DiskNav from '@/components/DiskNav/DiskNav';
import FoldButton from '@/components/TabWindow/FoldButton';
import { useCenterView } from '@/contexts/CenterViewContext/CenterViewContext';
import { isExporting } from '@/hooks/useDiskExport';
import { useExportFiles } from '@/hooks/useExportFiles';
import { keepText, useRowSelection } from '@/hooks/useRowSelection';
import type { DiskEntry } from '@/types/worker/analysis.worker.types';
import {
  DownloadIcon,
  ExportIcon,
  FileIcon,
  FolderIcon,
  LockIcon,
  UpIcon,
  fileKind,
} from '@/components/DiskIcons/DiskIcons';
import {
  Cell,
  Count,
  Crumbs,
  HeaderBtn,
  IconBox,
  ListHeader,
  PathRow,
  Row,
} from './DiskFileList.styles';
import { Note, Spacer } from '@/components/DiskSearch/DiskSearch.styles';
import { shownName } from '@/utils/shownName';

type SortKey = 'name' | 'size' | 'modified' | 'created' | 'accessed' | 'id';

const compare: Record<SortKey, (a: DiskEntry, b: DiskEntry) => number> = {
  name: (a, b) => a.name.localeCompare(b.name),
  size: (a, b) => a.size - b.size,
  modified: (a, b) => compareTime(a.modified, b.modified),
  created: (a, b) => compareTime(a.created, b.created),
  accessed: (a, b) => compareTime(a.accessed, b.accessed),
  id: (a, b) => (mftNumber(a) ?? -1) - (mftNumber(b) ?? -1),
};

// 목록마다 다른 번호: 같은 폴더도 다시 읽으면 줄이 밀릴 수 있음 (지워진 폴더를 찾으면 $OrphanFiles가 생김)
const listIds = new WeakMap<DiskEntry[], number>();
let lastListId = 0;
const listId = (list?: DiskEntry[]) => {
  if (!list) return 0;
  if (!listIds.has(list)) listIds.set(list, ++lastListId);
  return listIds.get(list)!;
};

/**
 * 파일 목록 창 (FTK의 File List처럼): 왼쪽 탐색기에서 고른 폴더의 내용을 표로
 * 열 머리를 눌러 정렬, 두 번 누르거나 Enter로 열기 (폴더는 들어가고 파일은 탭으로),
 * Backspace로 상위 폴더, ↑↓ PageUp/PageDown Home/End로 이동
 * 큰 폴더도 보이는 줄만 그림
 */
const DiskFileList: React.FC = () => {
  const t = useTranslations('diskExplorer');
  const { config } = useConfig();
  const { activeData } = useTab();
  const {
    images,
    folders,
    selected,
    select,
    reveal,
    revealed,
    openFile,
    download,
    exporting,
    losts,
    outerOf,
  } = useDisk();
  const crumbsOf = useCrumbs();
  const [sort, setSort] = useState<{ key: SortKey; desc: boolean }>({
    key: 'name',
    desc: false,
  });
  const crumbsRef = useRef<HTMLElement>(null);

  const key = selected && placeKey(selected);
  const entries = key ? folders[key] : undefined;
  const image = images.find((i) => i.key === selected?.imageKey);
  const part = image?.info?.partitions.find(
    (p) => p.index === selected?.partition
  );
  const visible = useCenterView().upper === 'files' && !!part;

  // 폴더 먼저, 그 안에서 고른 열로
  const rows = useMemo(() => {
    if (!entries) return [];
    const by = compare[sort.key];
    return [...entries].sort((a, b) => {
      if (a.dir !== b.dir) return a.dir ? -1 : 1;
      const order = by(a, b) || a.name.localeCompare(b.name);
      return sort.desc ? -order : order;
    });
  }, [entries, sort]);

  // 경로가 넘치면 끝(지금 폴더)이 보이게 (앞의 이미지·파티션 이름이 가려짐)
  useEffect(() => {
    const crumbs = crumbsRef.current;
    if (!visible || !crumbs) return;
    const toEnd = () => (crumbs.scrollLeft = crumbs.scrollWidth);
    toEnd();
    const observer = new ResizeObserver(toEnd);
    observer.observe(crumbs);
    return () => observer.disconnect();
  }, [key, visible]);

  const resetKey = `${key}|${listId(entries)}|${sort.key}|${sort.desc}`;
  const {
    selected: chosen,
    clickRow,
    toggleRow,
    clearRows,
  } = useRowSelection(resetKey);
  const exporter = useExportFiles(selected?.imageKey);
  const grid = useGridRows(rows.length, resetKey, visible);
  const { cursor } = grid;

  // '폴더에서 보기'로 왔으면 그 파일에, 상위 폴더로 올라왔으면 나온 폴더에 커서를 (보이게 스크롤)
  const came = useRef<{ place?: DiskPlace; revealed: DiskPlace | null }>({
    revealed: null,
  });
  const moveTo = useRef(grid.moveTo);
  moveTo.current = grid.moveTo;
  const focusGrid = grid.gridRef;
  useEffect(() => {
    if (!selected || !entries || !visible) return;
    const before = came.current;
    came.current = { place: selected, revealed };
    // 이 폴더 바로 아래의 것만
    const inHere = (p?: DiskPlace | null | false) =>
      !!p &&
      p.path !== selected.path &&
      placeKey({ ...p, path: parentPath(p.path) }) === key;
    const target = [
      revealed !== before.revealed && revealed,
      before.place,
    ].find(inHere);
    const at = target ? rows.findIndex((e) => e.path === target.path) : -1;
    if (at < 0) return;
    moveTo.current(at);
    // 결과 목록에서 넘어와 초점이 사라졌으면 여기로 (키보드로 이어서)
    if (document.activeElement === document.body)
      focusGrid.current?.focus({ preventScroll: true });
  }, [selected, entries, visible, key, revealed, rows, focusGrid]);

  if (!visible || !selected || !image || !part) return null;

  const placeOf = (path: string): DiskPlace => ({ ...selected, path });
  const source = activeData?.diskSource;
  const isActive = (e: DiskEntry) => isSourceOf(source, placeOf(e.path));
  const hasIds = rows.some((e) => e.id);
  const deletedCount = rows.filter((e) => e.deleted).length;

  const atRoot = selected.path === '/';
  const formatted = !!entries && looksFormatted(entries);
  // 빈 자리에서 옛 폴더를 찾을 수 있는 파티션
  const place = canFindLost(part.fs) &&
    image.info && {
      imageKey: image.key,
      partition: part.index,
      session: image.info.session,
    };
  const lost = losts[lostKey(image.key, part.index)];

  const goTo = (place: DiskPlace) => {
    select(place);
    reveal(place);
  };
  const go = (path: string) => goTo(placeOf(path));
  // 맨 위 폴더의 위는, 다른 이미지 안에서 펼친 것이면 그 파일이 든 폴더
  const outer = atRoot ? outerOf(image.key) : undefined;
  const goUp = () =>
    outer
      ? goTo({
          imageKey: outer.imageKey,
          partition: outer.partition,
          path: parentPath(outer.entry.path),
        })
      : go(parentPath(selected.path));
  const open = (e: DiskEntry) => {
    if (e.dir) go(e.path);
    else openFile(placeOf(e.path), e);
  };

  // 고른 것이 없으면 이 폴더의 모든 항목 (폴더는 그 안까지)
  const exportRows = () =>
    exporter.start(() =>
      exporter.picked(
        rows
          .filter((_, i) => !chosen.size || chosen.has(i))
          .map((entry) => ({ partition: selected.partition, entry })),
        // 일부만 골랐으면 고른 것은 모두 담김
        !chosen.size && isPartial(entries)
      )
    );

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') clearRows();
    else if (e.key === ' ') {
      if (rows[cursor]) toggleRow(cursor);
    } else return false;
    return true;
  };

  const crumbs = crumbsOf(placeOf(selected.path), image.file.name, part);

  const date = (e: DiskEntry, ms?: number) =>
    ms ? entryDate(ms, config.ui, e.local) : '';
  // FAT 시각은 시간대가 없음, exFAT은 적지 않은 것이 있을 수 있음 (열 머리에 안내)
  const noZone = part.fs !== 'ntfs' && rows.some((e) => e.local);
  const columns: {
    key: SortKey;
    label: string;
    right?: boolean;
    /** 넓을 때만 보이는 열 */
    wide?: boolean;
    /** 아주 좁으면 숨기는 열 */
    mid?: boolean;
  }[] = [
    { key: 'name', label: t('name') },
    { key: 'size', label: t('size'), right: true },
    { key: 'modified', label: t('modified'), mid: true },
    { key: 'created', label: t('created'), wide: true },
    { key: 'accessed', label: t('accessed'), wide: true },
    { key: 'id', label: hasIds ? t('mftId') : '', right: true, wide: true },
  ];

  return (
    <DiskPane label={t('fileList')}>
      <ListHeader>
        <DiskNav imageKey={image.key} view="files" />
        <Spacer />
        {entries && (
          <Count>
            {t('items', { count: rows.length })}
            {deletedCount > 0 &&
              ` · ${t('deletedCount', { count: deletedCount })}`}
            {chosen.size > 0 &&
              ` · ${t('chosenCount', { count: chosen.size })}`}
          </Count>
        )}
        <FoldButton pane="disk" />
      </ListHeader>
      <PathRow>
        <HeaderBtn
          type="button"
          title={t('parentFolder')}
          aria-label={t('parentFolder')}
          disabled={atRoot && !outer}
          onClick={goUp}
        >
          <UpIcon />
        </HeaderBtn>
        <Crumbs ref={crumbsRef} aria-label={shownName(selected.path)}>
          {crumbs.map((c, i) => (
            <React.Fragment key={i}>
              {i > 0 && <span aria-hidden>›</span>}
              <button type="button" onClick={() => goTo(c.place)}>
                {shownName(c.label)}
              </button>
            </React.Fragment>
          ))}
        </Crumbs>
        {/* 비어 있으면 아래 안내 줄에 */}
        {place && entries && !(atRoot && formatted && !lost) && (
          <LostButton {...place} />
        )}
        <HeaderBtn
          type="button"
          title={t(chosen.size ? 'exportChosen' : 'exportFolder')}
          aria-label={t(chosen.size ? 'exportChosen' : 'exportFolder')}
          disabled={!rows.length || isExporting(exporting)}
          onClick={exportRows}
        >
          <ExportIcon />
        </HeaderBtn>
      </PathRow>
      {isPartial(entries) && <Note $bad>{t('folderPartial')}</Note>}
      {place && <LostFolders {...place} path={selected.path} open={go} />}
      {atRoot && place && formatted && !lost && (
        <Note>
          {t('lostAbout')} <LostButton {...place} />
        </Note>
      )}
      {atRoot && part.fs === 'ntfs' && formatted && (
        <Note>{t('formattedNtfs')}</Note>
      )}
      {atRoot && skipsDeleted(part.fs) && (
        <Note>{t('noDeleted', { fs: fsName(part.fs) })}</Note>
      )}

      <ResultGrid
        id="disk-row"
        label={t('fileList')}
        rows={grid}
        count={rows.length}
        multiselectable
        columns={columns.map(({ key: by, ...c }) => ({
          ...c,
          title:
            noZone && ['modified', 'created', 'accessed'].includes(by)
              ? t('noTimeZone')
              : undefined,
          sorted: sort.key === by && !!c.label,
          desc: sort.desc,
          onSort: c.label
            ? () => setSort((s) => ({ key: by, desc: s.key === by && !s.desc }))
            : undefined,
        }))}
        empty={
          !entries
            ? t('loading')
            : rows.length
              ? undefined
              : t(selected.path === '/' ? 'emptyRoot' : 'empty')
        }
        onOpen={() => rows[cursor] && open(rows[cursor])}
        onBack={() => (!atRoot || outer) && goUp()}
        onKey={onKey}
        renderRow={(i) => {
          const e = rows[i];
          const kind = fileKind(e.name);
          const label = entryLabel(e, t);
          return (
            <Row
              key={e.path}
              id={`disk-row-${i}`}
              role="row"
              aria-rowindex={i + 2}
              aria-selected={chosen.has(i)}
              aria-label={label}
              title={[
                label,
                shownName(e.path),
                e.link && `${t('link')}: ${shownName(e.link)}`,
                ...contentHints(e, t),
                e.encrypted &&
                  !e.closed &&
                  t(e.dir ? 'encryptedFolderHint' : 'encryptedHint'),
              ]
                .filter(Boolean)
                .join('\n')}
              $cursor={i === cursor}
              $chosen={chosen.has(i)}
              $active={isActive(e)}
              $deleted={e.deleted}
              $dim={kind === 'system'}
              onMouseDown={keepText}
              onClick={(ev) => {
                grid.pick(i);
                clickRow(i, ev);
              }}
              onDoubleClick={() => open(e)}
            >
              <Cell role="gridcell" data-name>
                <IconBox $kind={e.dir ? 'folder' : kind}>
                  {e.dir ? <FolderIcon /> : <FileIcon kind={kind} />}
                </IconBox>
                <span>{shownName(e.name)}</span>
                {e.encrypted && <LockIcon size={11} />}
              </Cell>
              <Cell role="gridcell" $right $muted>
                {e.dir ? '' : formatBytes(e.size)}
              </Cell>
              <Cell role="gridcell" $muted data-mid>
                {date(e, e.modified)}
              </Cell>
              <Cell role="gridcell" $muted data-wide>
                {date(e, e.created)}
              </Cell>
              <Cell role="gridcell" $muted data-wide>
                {e.accessed ? accessedDate(e.accessed, config.ui, e.local) : ''}
              </Cell>
              <Cell role="gridcell" $right $muted data-wide>
                {mftNumber(e) ?? ''}
              </Cell>
              {e.dir ? (
                <span />
              ) : (
                <RowButton
                  label={t('download')}
                  onClick={() => void download(placeOf(e.path), e)}
                >
                  <DownloadIcon />
                </RowButton>
              )}
            </Row>
          );
        }}
      />
    </DiskPane>
  );
};

export default DiskFileList;
