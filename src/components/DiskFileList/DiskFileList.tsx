'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import {
  isSourceOf,
  placeKey,
  useDisk,
  usePartitionName,
  type DiskPlace,
} from '@/contexts/DiskContext/DiskContext';
import { formatBytes, getDate } from '@/utils/formatters';
import {
  compareTime,
  entryLabel,
  mftNumber,
  parentPath,
  pathCrumbs,
} from '@/utils/diskImage';
import { useResizableHeight } from '@/hooks/useResizableHeight';
import type { DiskEntry } from '@/types/worker/analysis.worker.types';
import {
  CloseIcon,
  DownloadIcon,
  FileIcon,
  FolderIcon,
  UpIcon,
  fileKind,
} from '@/components/DiskIcons/DiskIcons';
import {
  Cell,
  Count,
  Crumbs,
  Empty,
  Grid,
  HeadCell,
  HeadRow,
  HeaderBtn,
  IconBox,
  ListContainer,
  ListHeader,
  HEAD_HEIGHT,
  ROW_HEIGHT,
  ResizeHandle,
  Row,
  RowBtn,
} from './DiskFileList.styles';

type SortKey = 'name' | 'size' | 'modified' | 'created' | 'accessed' | 'id';

const HEIGHT_KEY = 'ice_disk_list_height';
const DEFAULT_HEIGHT = 240;
const MIN_HEIGHT = ROW_HEIGHT * 4;
// 보이는 줄 위아래로 더 그려 두는 줄 수 (빠르게 스크롤해도 빈칸이 안 보이게)
const OVERSCAN = 10;

const compare: Record<SortKey, (a: DiskEntry, b: DiskEntry) => number> = {
  name: (a, b) => a.name.localeCompare(b.name),
  size: (a, b) => a.size - b.size,
  modified: (a, b) => compareTime(a.modified, b.modified),
  created: (a, b) => compareTime(a.created, b.created),
  accessed: (a, b) => compareTime(a.accessed, b.accessed),
  id: (a, b) => (mftNumber(a) ?? -1) - (mftNumber(b) ?? -1),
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
  const { activeData, activeKey } = useTab();
  const {
    images,
    folders,
    selected,
    select,
    reveal,
    openFile,
    download,
    imageFor,
  } = useDisk();
  const partitionName = usePartitionName();
  const [sort, setSort] = useState<{ key: SortKey; desc: boolean }>({
    key: 'name',
    desc: false,
  });
  // 키보드로 고른 줄
  const [cursor, setCursor] = useState(0);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewHeight, setViewHeight] = useState(DEFAULT_HEIGHT);
  const { height, startResize } = useResizableHeight(
    HEIGHT_KEY,
    MIN_HEIGHT,
    DEFAULT_HEIGHT
  );
  const gridRef = useRef<HTMLDivElement>(null);
  const crumbsRef = useRef<HTMLElement>(null);

  const key = selected && placeKey(selected);
  const entries = key ? folders[key] : undefined;
  const image = images.find((i) => i.key === selected?.imageKey);
  const part = image?.info?.partitions.find(
    (p) => p.index === selected?.partition
  );
  // 방금 폴더를 골랐으면 보임 (지금 탭과 다른 이미지의 폴더를 골라도)
  // 탭을 바꾸면 그 탭이 고른 이미지와 관련 있을 때만 (일반 파일 탭에서는 헥스 뷰어 자리를 빼앗지 않게)
  // (언어를 바꿔 다시 그려져도 고른 폴더는 그대로 보이게, 탭이 실제로 바뀔 때만 내림)
  const [picked, setPicked] = useState(!!selected);
  const lastTab = useRef(activeKey);
  useEffect(() => setPicked(!!selected), [selected]);
  useEffect(() => {
    if (lastTab.current === activeKey) return;
    lastTab.current = activeKey;
    setPicked(false);
  }, [activeKey]);
  // (이미지 안에서 꺼낸 디스크 이미지를 탐색기에 넣었으면 꺼낸 곳과 그 이미지 모두 관련 있음)
  const visible =
    !!part &&
    (picked ||
      !activeData ||
      activeData.diskSource?.imageKey === selected?.imageKey ||
      imageFor({ file: activeData.file })?.key === selected?.imageKey);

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

  // 다른 폴더로 가거나 정렬을 바꾸면 맨 위로 (같은 번호의 다른 항목이 골라져 있지 않게)
  useEffect(() => {
    setCursor(0);
  }, [key, sort]);

  // 표가 새로 그려질 때마다(다른 폴더, 숨겼다 다시 보임) 스크롤은 맨 위에서 시작하므로 상태도 맞춤
  // 보이는 높이도 이때부터 다시 지켜봄
  useEffect(() => {
    const grid = gridRef.current;
    if (!visible || !grid) return;
    grid.scrollTop = 0;
    setScrollTop(0);
    setViewHeight(grid.clientHeight);
    const observer = new ResizeObserver(() => setViewHeight(grid.clientHeight));
    observer.observe(grid);
    return () => observer.disconnect();
  }, [key, visible]);

  if (!visible || !selected || !image || !part) return null;

  const placeOf = (path: string): DiskPlace => ({ ...selected, path });
  const source = activeData?.diskSource;
  const isActive = (e: DiskEntry) => isSourceOf(source, placeOf(e.path));
  const hasIds = rows.some((e) => e.id);
  const deletedCount = rows.filter((e) => e.deleted).length;

  const go = (path: string) => {
    select(placeOf(path));
    reveal(placeOf(path));
  };
  const open = (e: DiskEntry) => {
    if (e.dir) go(e.path);
    else openFile(placeOf(e.path), e);
  };

  // 고른 줄이 보이도록 스크롤
  const moveTo = (i: number) => {
    const next = Math.max(0, Math.min(rows.length - 1, i));
    setCursor(next);
    const grid = gridRef.current;
    if (!grid) return;
    // 줄의 위치 (위에 붙어 있는 열 머리 줄에 가리지 않게)
    const top = HEAD_HEIGHT + next * ROW_HEIGHT;
    if (top < grid.scrollTop + HEAD_HEIGHT) grid.scrollTop = top - HEAD_HEIGHT;
    else if (top + ROW_HEIGHT > grid.scrollTop + grid.clientHeight)
      grid.scrollTop = top + ROW_HEIGHT - grid.clientHeight;
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.target !== gridRef.current) return;
    const page = Math.max(1, Math.floor(viewHeight / ROW_HEIGHT) - 1);
    switch (e.key) {
      case 'ArrowDown':
        moveTo(cursor + 1);
        break;
      case 'ArrowUp':
        moveTo(cursor - 1);
        break;
      case 'PageDown':
        moveTo(cursor + page);
        break;
      case 'PageUp':
        moveTo(cursor - page);
        break;
      case 'Home':
        moveTo(0);
        break;
      case 'End':
        moveTo(rows.length - 1);
        break;
      case 'Enter':
        if (rows[cursor]) open(rows[cursor]);
        break;
      case 'Backspace':
        if (selected.path !== '/') go(parentPath(selected.path));
        break;
      default:
        return;
    }
    e.preventDefault();
  };

  const crumbs = pathCrumbs(
    image.file.name,
    partitionName(part),
    selected.path
  );

  const date = (ms?: number) => (ms ? getDate(ms, config.ui.dateFormat) : '');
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

  // 보이는 줄만 그림
  const first = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN);
  const last = Math.min(
    rows.length,
    Math.ceil((scrollTop + viewHeight) / ROW_HEIGHT) + OVERSCAN
  );

  return (
    <ListContainer aria-label={t('fileList')}>
      <ListHeader>
        <HeaderBtn
          type="button"
          title={t('parentFolder')}
          aria-label={t('parentFolder')}
          disabled={selected.path === '/'}
          onClick={() => go(parentPath(selected.path))}
        >
          <UpIcon />
        </HeaderBtn>
        <Crumbs ref={crumbsRef} aria-label={selected.path}>
          {crumbs.map((c, i) => (
            <React.Fragment key={i}>
              {i > 0 && <span aria-hidden>›</span>}
              <button type="button" onClick={() => go(c.path)}>
                {c.label}
              </button>
            </React.Fragment>
          ))}
        </Crumbs>
        {entries && (
          <Count>
            {t('items', { count: rows.length })}
            {deletedCount > 0 &&
              ` · ${t('deletedCount', { count: deletedCount })}`}
          </Count>
        )}
        <HeaderBtn
          type="button"
          title={t('closeList')}
          aria-label={t('closeList')}
          onClick={() => select(null)}
        >
          <CloseIcon />
        </HeaderBtn>
      </ListHeader>

      <Grid
        ref={gridRef}
        role="grid"
        aria-label={t('fileList')}
        aria-rowcount={rows.length + 1}
        // 고른 줄이 그려져 있을 때만 (보이는 줄만 그리므로 스크롤로 빠졌을 수 있음)
        aria-activedescendant={
          cursor >= first && cursor < last ? `disk-row-${cursor}` : undefined
        }
        tabIndex={0}
        // 항목 수와 상관없이 고정 (사용자가 아래 끝을 끌어 늘리고 줄임)
        style={{ height }}
        onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
        onKeyDown={onKeyDown}
      >
        <HeadRow role="row" aria-rowindex={1}>
          {columns.map((c) => (
            <HeadCell
              key={c.key}
              type="button"
              role="columnheader"
              $right={c.right}
              data-wide={c.wide || undefined}
              data-mid={c.mid || undefined}
              disabled={!c.label}
              aria-sort={
                sort.key === c.key
                  ? sort.desc
                    ? 'descending'
                    : 'ascending'
                  : undefined
              }
              onClick={() =>
                setSort((s) => ({
                  key: c.key,
                  desc: s.key === c.key ? !s.desc : false,
                }))
              }
            >
              {c.label}
              {sort.key === c.key && c.label && (sort.desc ? ' ▾' : ' ▴')}
            </HeadCell>
          ))}
          <span />
        </HeadRow>

        {!entries ? (
          <Empty>{t('loading')}</Empty>
        ) : rows.length === 0 ? (
          <Empty>{t('empty')}</Empty>
        ) : (
          <div
            role="presentation"
            style={{ height: rows.length * ROW_HEIGHT, position: 'relative' }}
          >
            <div
              role="rowgroup"
              style={{ transform: `translateY(${first * ROW_HEIGHT}px)` }}
            >
              {rows.slice(first, last).map((e, n) => {
                const i = first + n;
                const kind = fileKind(e.name);
                const label = entryLabel(e, t('deleted'));
                return (
                  <Row
                    key={e.path}
                    id={`disk-row-${i}`}
                    role="row"
                    aria-rowindex={i + 2}
                    aria-selected={i === cursor}
                    aria-label={label}
                    title={`${label}\n${e.path}`}
                    $cursor={i === cursor}
                    $active={isActive(e)}
                    $deleted={e.deleted}
                    $dim={kind === 'system'}
                    onClick={() => {
                      setCursor(i);
                      gridRef.current?.focus({ preventScroll: true });
                    }}
                    onDoubleClick={() => open(e)}
                  >
                    <Cell role="gridcell" data-name>
                      <IconBox $kind={e.dir ? 'folder' : kind}>
                        {e.dir ? <FolderIcon /> : <FileIcon kind={kind} />}
                      </IconBox>
                      <span>{e.name}</span>
                    </Cell>
                    <Cell role="gridcell" $right $muted>
                      {e.dir ? '' : formatBytes(e.size)}
                    </Cell>
                    <Cell role="gridcell" $muted data-mid>
                      {date(e.modified)}
                    </Cell>
                    <Cell role="gridcell" $muted data-wide>
                      {date(e.created)}
                    </Cell>
                    <Cell role="gridcell" $muted data-wide>
                      {date(e.accessed)}
                    </Cell>
                    <Cell role="gridcell" $right $muted data-wide>
                      {mftNumber(e) ?? ''}
                    </Cell>
                    {e.dir ? (
                      <span />
                    ) : (
                      <RowBtn
                        type="button"
                        tabIndex={-1}
                        aria-label={t('download')}
                        title={t('download')}
                        onClick={(ev) => {
                          ev.stopPropagation();
                          download(placeOf(e.path), e);
                        }}
                      >
                        <DownloadIcon />
                      </RowBtn>
                    )}
                  </Row>
                );
              })}
            </div>
          </div>
        )}
      </Grid>
      <ResizeHandle
        role="separator"
        aria-orientation="horizontal"
        aria-label={t('resizeList')}
        onPointerDown={(ev) => startResize(ev, gridRef.current)}
      />
    </ListContainer>
  );
};

export default DiskFileList;
