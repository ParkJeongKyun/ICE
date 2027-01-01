'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import ConfirmDialog from '@/components/common/ConfirmDialog/ConfirmDialog';
import Collapse from '@/components/common/Collapse/Collapse';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import { useCenterView } from '@/contexts/CenterViewContext/CenterViewContext';
import { useProcess } from '@/contexts/ProcessContext/ProcessContext';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import {
  isSourceOf,
  placeKey,
  useAlsoText,
  useDisk,
  useShownPartitionName,
  type DiskImage,
  type DiskPlace,
} from '@/contexts/DiskContext/DiskContext';
import { formatBytes, getBytes } from '@/utils/formatters';
import {
  accessedDate,
  ancestors,
  entryDate,
  contentHints,
  entryLabel,
  isPartial,
  ewfDetails,
  mftNumber,
  plain,
  parentPath,
} from '@/utils/diskImage';
import { useResizableHeight } from '@/hooks/useResizableHeight';
import type {
  DiskEntry,
  DiskPartition,
} from '@/types/worker/analysis.worker.types';
import {
  ChevronIcon,
  CloseIcon,
  CollapseAllIcon,
  DiskIcon,
  DownloadIcon,
  FileIcon,
  FolderIcon,
  LockIcon,
  SearchAllIcon,
  PartitionIcon,
  fileKind,
} from '@/components/DiskIcons/DiskIcons';
import UnlockDialog from './UnlockDialog';
import DiskExportNote from '@/components/DiskExportNote/DiskExportNote';
import {
  Chevron,
  FilterInput,
  Guide,
  Hint,
  HintBtn,
  IconBox,
  Meta,
  Name,
  ResizeHandle,
  RowBtn,
  ToolBtn,
  Toolbar,
  TreeContainer,
  TreeRow,
} from './DiskTree.styles';
import { shownName } from '@/utils/shownName';

/** 한 폴더에서 처음 그리는 항목 수 (큰 폴더도 트리가 느려지지 않게, 나머지는 '더 보기') */
const PAGE = 300;
/** 트리 높이 (내용과 상관없이 고정, 아래 끝을 끌어 바꾸고 브라우저에 기억) */
const HEIGHT_KEY = 'ice_disk_tree_height';
const MIN_HEIGHT = 80;
const DEFAULT_HEIGHT = 260;

/** 열어 보지 않고도 펼칠 수 있다고 볼 파일 (내용은 꺼낸 뒤에 확인) */
const isNestable = (e: DiskEntry) =>
  /\.zip$/i.test(e.name) && !!e.size && !e.elsewhere && !e.closed;
/** ZIP은 볼륨이 없어 파티션 줄 없이 바로 폴더를 보임 */
const zipRoot = ({ key, info }: DiskImage): DiskPlace | undefined =>
  info?.format === 'zip'
    ? { imageKey: key, partition: 0, path: '/' }
    : undefined;

const canUnlock = (part: DiskPartition) => part.kind === 'BitLocker';

/** 화면에 그릴 한 줄 (펼친 트리를 위에서부터 늘어놓은 것) */
type Row =
  | {
      kind: 'image';
      key: string;
      depth: number;
      image: DiskImage;
      open: boolean;
    }
  | {
      kind: 'partition';
      key: string;
      depth: number;
      place: DiskPlace;
      part: DiskPartition;
      open: boolean;
    }
  | {
      kind: 'folder';
      key: string;
      depth: number;
      place: DiskPlace;
      entry: DiskEntry;
      open: boolean;
    }
  | {
      kind: 'file';
      key: string;
      depth: number;
      place: DiskPlace;
      entry: DiskEntry;
      /** 그 자리에서 펼친 것 (ZIP, 디스크 이미지) */
      inside?: DiskImage;
      /** 펼칠 수 있으면 펼쳤는지 */
      open?: boolean;
    }
  | { kind: 'more'; key: string; depth: number; folder: string; left: number }
  /** 직접 연 일반 파일 */
  | { kind: 'plain'; key: string; depth: number; file: File }
  | {
      kind: 'hint';
      key: string;
      depth: number;
      text: string;
      /** 결과를 믿기 전에 알아야 할 것 */
      bad?: boolean;
      // 안내 옆 단추 (나뉜 E01의 나머지 파일 추가)
      action?: { label: string; run: () => void };
    };

type ItemRow = Exclude<Row, { kind: 'hint' }>;

/**
 * 왼쪽 사이드바 탐색기 (VS Code 탐색기처럼): 디스크 이미지 → 파티션 → 폴더 → 파일
 * 폴더는 펼칠 때 읽고, 파일을 누르면 새 헥스 탭으로 엶 (지금 탭의 파일은 강조)
 * 키보드: ↑↓ 이동, → 펼치기/첫 항목, ← 접기/상위, Enter 열기, Home/End
 * 찾기는 이미 읽은 폴더 안에서만 (맞는 항목과 그 상위 폴더만 보임)
 * 직접 연 일반 파일도 이미지 아래에 함께 보임: 탭을 닫아도 남고, 누르면 그 탭으로 (닫았으면 다시 엶)
 * (일반 파일만 있으면 파일 정보를 밀어내지 않게 줄 수만큼만, 찾기 줄도 없이)
 */
const DiskTree: React.FC = () => {
  const t = useTranslations('diskExplorer');
  // 폴더마다 지금까지 펼쳐 보인 항목 수
  const [shown, setShown] = useState<Record<string, number>>({});
  // 접어 둔 이미지
  const [closedImages, setClosedImages] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState('');
  // 키보드로 고른 줄 (한 줄만 Tab으로 들어올 수 있게)
  const [focusKey, setFocusKey] = useState<string | null>(null);
  const { height, startResize } = useResizableHeight(
    HEIGHT_KEY,
    MIN_HEIGHT,
    DEFAULT_HEIGHT
  );
  const treeRef = useRef<HTMLDivElement>(null);
  // 닫을지 묻고 있는 줄 (이미지나 직접 연 파일)
  const [closing, setClosing] = useState<
    { image: DiskImage } | { file: File } | null
  >(null);
  // 잠금을 풀고 있는 파티션
  const [unlocking, setUnlocking] = useState<{
    place: DiskPlace;
    name: string;
  } | null>(null);
  // 나머지 E01 파일을 고르는 창 (어느 이미지에 더할지)
  const segmentInput = useRef<HTMLInputElement>(null);
  const segmentTarget = useRef<string | null>(null);
  const { activeData, tabData } = useTab();
  // 분석 중에는 탭을 닫지 못함 (탭의 닫기 단추와 같음)
  const { isProcessing } = useProcess();
  const {
    images,
    folders,
    expanded,
    toggle,
    collapseAll,
    openFile,
    download,
    removeImage,
    tabsOf,
    addSegments,
    busy,
    revealed,
    selected,
    select,
    imageFor,
    openSearch,
    files,
    showFile,
    openFiles,
    removeFile,
    outerOf,
    insideOf,
    openInside,
    insideCount,
  } = useDisk();
  // 꺼내는 중인 ZIP
  const [opening, setOpening] = useState<ReadonlySet<string>>(new Set());
  /** 이미지의 줄 (다른 이미지 안에서 펼친 것이면 그 파일의 줄) */
  const rowOfImage = useCallback(
    (key: string) => {
      const outer = outerOf(key);
      return outer ? placeKey({ ...outer, path: outer.entry.path }) : key;
    },
    [outerOf]
  );
  const { upper } = useCenterView();
  const { config } = useConfig();
  const partitionName = useShownPartitionName();
  const alsoText = useAlsoText();
  // 보여 달라고 한 줄 (폴더를 읽어 그 줄이 그려지면 스크롤)
  const pending = useRef<string | null>(null);

  // 탐색기 칸을 접어 두었어도 탭 위 경로를 누르면 다시 열린 채로 그림 (Collapse는 열림 상태를 스스로 가짐)
  const [shownCount, setShownCount] = useState(0);

  const latestImages = useRef(images);
  latestImages.current = images;
  // 탭 위 경로를 눌렀을 때: 찾기를 비우고 이미지를 펼친 뒤 그 줄이 그려지기를 기다림
  useEffect(() => {
    if (!revealed) return;
    setShownCount((n) => n + 1);
    setQuery('');
    setClosedImages((prev) => {
      const next = new Set(prev);
      for (
        let key: string | undefined = revealed.imageKey;
        key;
        key = outerOf(key)?.imageKey
      )
        next.delete(key);
      return next;
    });
    // ZIP의 맨 위는 따로 줄이 없음
    const image = latestImages.current.find((i) => i.key === revealed.imageKey);
    pending.current =
      image && zipRoot(image) && revealed.path === '/'
        ? rowOfImage(image.key)
        : placeKey(revealed);
    setFocusKey(pending.current);
  }, [revealed, outerOf, rowOfImage]);

  // 이미지를 새로 추가하면 그 줄을 맨 위로 (아래 안내·단추까지 보이게)
  const imageCount = useRef(images.length);
  const toTop = useRef(false);
  useEffect(() => {
    const last = images[images.length - 1];
    // (다른 이미지 안에서 펼친 것은 누른 그 자리에)
    if (images.length > imageCount.current && !outerOf(last.key)) {
      pending.current = last.key;
      toTop.current = true;
    }
    imageCount.current = images.length;
  }, [images, outerOf]);

  // 일부러 의존성 없이 그릴 때마다: 펼친 줄이 실제로 그려진 뒤에 스크롤해야 함 (pending은 ref)
  // setShown은 '더 보기'를 늘릴 때만 부르고, 늘린 뒤에는 조건이 다시 맞지 않아 반복되지 않음
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!pending.current) return;
    const row = treeRef.current?.querySelector<HTMLElement>(
      `[data-key="${CSS.escape(pending.current)}"]`
    );
    if (!row) {
      if (!revealed) return;
      // 큰 폴더에서 '더 보기' 뒤에 있으면 그 항목까지 펼쳐 보임
      // (보여 줄 항목뿐 아니라 그 위의 폴더들도 각자 상위 폴더에서 '더 보기' 뒤에 있을 수 있음)
      // (루트 '/'는 파티션 줄 자체라 펼칠 상위 목록이 없음)
      // 다른 이미지 안에서 펼친 것이면 그 바깥 이미지의 폴더부터
      const places = [{ ...revealed }];
      for (
        let outer = outerOf(revealed.imageKey);
        outer;
        outer = outerOf(outer.imageKey)
      )
        places.unshift({ ...outer, path: outer.entry.path });
      const chain = places.flatMap((place) =>
        place.path === '/'
          ? []
          : [...ancestors(place.path).slice(1), place.path].map((path) => ({
              ...place,
              path,
            }))
      );
      const more: Record<string, number> = {};
      for (const place of chain) {
        const parent = placeKey({ ...place, path: parentPath(place.path) });
        const at = folders[parent]?.findIndex((e) => e.path === place.path);
        if (at === undefined) break; // 아직 읽는 중
        // 폴더를 읽었는데 그 항목이 없으면 기다리지 않음 (나중에 엉뚱하게 스크롤하지 않게)
        if (at === -1) {
          pending.current = null;
          return;
        }
        if (at >= (shown[parent] ?? PAGE))
          more[parent] = Math.ceil((at + 1) / PAGE) * PAGE;
      }
      if (Object.keys(more).length > 0)
        setShown((prev) => ({ ...prev, ...more }));
      return;
    }
    pending.current = null;
    // 맨 위로 맞추는 것은 트리 안에서만 (휴대폰에서 바깥 칸까지 밀려 제목 줄이 가려지지 않게)
    const tree = treeRef.current;
    if (tree && toTop.current)
      tree.scrollTop +=
        row.getBoundingClientRect().top - tree.getBoundingClientRect().top;
    row.scrollIntoView({ block: 'nearest' });
    toTop.current = false;
  });

  const focusRow = useCallback((key: string) => {
    setFocusKey(key);
    treeRef.current
      ?.querySelector<HTMLElement>(`[data-key="${CSS.escape(key)}"]`)
      ?.focus();
  }, []);

  const hasImages = images.length > 0;
  if (!hasImages && files.length === 0) return null;

  // ---- 보이는 줄 만들기 ----
  const q = plain(query.trim());
  const hit = (name: string) => plain(name).includes(q);
  // 읽어 둔 하위 폴더까지 찾아 맞는 항목이 있는지
  const found = new Map<string, boolean>();
  const hasHit = (place: DiskPlace): boolean => {
    const key = placeKey(place);
    if (found.has(key)) return found.get(key)!;
    found.set(key, false);
    const result = (folders[key] ?? []).some((e) => hitIn(place, e));
    found.set(key, result);
    return result;
  };
  /** 안에서 펼친 것에 맞는 항목이 있는지 */
  const hasHitInside = (image?: DiskImage) =>
    !!image?.info?.partitions.some(
      (p) =>
        p.fs && hasHit({ imageKey: image.key, partition: p.index, path: '/' })
    );
  /** 이름이 맞거나, 그 안에 맞는 것이 있는지 */
  const hitIn = (folder: DiskPlace, e: DiskEntry): boolean => {
    if (hit(e.name)) return true;
    const place = { ...folder, path: e.path };
    return e.dir ? hasHit(place) : hasHitInside(insideOf(place));
  };
  const isOpen = (place: DiskPlace) =>
    expanded.has(placeKey(place)) || (!!q && hasHit(place));

  /** 펼친 이미지인지 (목록을 읽지 못한 ZIP은 접힌 것으로: 다시 누르면 다시 읽음) */
  const isUnfolded = (image: DiskImage) => {
    if (closedImages.has(image.key)) return false;
    const zip = zipRoot(image);
    return !zip || !!folders[placeKey(zip)] || expanded.has(placeKey(zip));
  };

  const askKey = (place: DiskPlace, part: DiskPartition) =>
    setUnlocking({ place, name: partitionName(part) });

  const rows: Row[] = [];
  const pushFolder = (place: DiskPlace, depth: number) => {
    const key = placeKey(place);
    const entries = folders[key];
    if (!entries) {
      rows.push({
        kind: 'hint',
        key: `${key}#hint`,
        depth,
        text: t('loading'),
      });
      return;
    }
    const list = q ? entries.filter((e) => hitIn(place, e)) : entries;
    if (isPartial(entries))
      rows.push({
        kind: 'hint',
        key: `${key}#partial`,
        depth,
        text: t('folderPartial'),
        bad: true,
      });
    if (list.length === 0 && !q)
      rows.push({ kind: 'hint', key: `${key}#hint`, depth, text: t('empty') });
    const limit = shown[key] ?? PAGE;
    for (const entry of list.slice(0, limit)) {
      const child = { ...place, path: entry.path };
      const childKey = placeKey(child);
      if (entry.dir) {
        const open = isOpen(child);
        rows.push({
          kind: 'folder',
          key: childKey,
          depth,
          place: child,
          entry,
          open,
        });
        if (open) pushFolder(child, depth + 1);
      } else {
        const inside = insideOf(child);
        const open =
          !!inside && (isUnfolded(inside) || (!!q && hasHitInside(inside)));
        rows.push({
          kind: 'file',
          key: childKey,
          depth,
          place: child,
          entry,
          inside,
          ...((inside || isNestable(entry)) && { open }),
        });
        if (inside && open) pushContents(inside, depth + 1);
        else if (!inside && opening.has(childKey))
          rows.push({
            kind: 'hint',
            key: `${childKey}#opening`,
            depth: depth + 1,
            text: t('loading'),
          });
      }
    }
    if (list.length > limit)
      rows.push({
        kind: 'more',
        key: `${key}#more`,
        depth,
        folder: key,
        left: list.length - limit,
      });
  };

  /** 이미지의 줄 아래: 알릴 것, 파티션과 그 안 */
  function pushContents(image: DiskImage, depth: number) {
    if (!image.info) {
      rows.push({
        kind: 'hint',
        key: `${image.key}#hint`,
        depth,
        ...(image.missing
          ? {
              text: t('ewfMissing', { count: image.segments.length + 1 }),
              action: {
                label: t('addSegments'),
                run: () => {
                  segmentTarget.current = image.key;
                  segmentInput.current?.click();
                },
              },
            }
          : { text: t('loading') }),
      });
      return;
    }
    for (const note of image.info.notes ?? [])
      rows.push({
        kind: 'hint',
        key: `${image.key}#${note}`,
        depth,
        text: t(`partitionNotes.${note}`),
        bad: true,
      });
    const zip = zipRoot(image);
    if (zip) {
      pushFolder(zip, depth);
      return;
    }
    for (const part of image.info.partitions) {
      const place = { imageKey: image.key, partition: part.index, path: '/' };
      const partOpen = !!part.fs && isOpen(place);
      rows.push({
        kind: 'partition',
        key: placeKey(place),
        depth,
        place,
        part,
        open: partOpen,
      });
      if (canUnlock(part))
        rows.push({
          kind: 'hint',
          key: `${placeKey(place)}#locked`,
          depth: depth + 1,
          text: t('unlockHint'),
          action: { label: t('unlock'), run: () => askKey(place, part) },
        });
      if (part.mixed)
        rows.push({
          kind: 'hint',
          key: `${placeKey(place)}#mixed`,
          depth: depth + 1,
          text: t('mixedVolume'),
          bad: true,
        });
      if (part.also)
        rows.push({
          kind: 'hint',
          key: `${placeKey(place)}#also`,
          depth: depth + 1,
          text: alsoText(part.also),
          bad: true,
        });
      if (partOpen) pushFolder(place, depth + 1);
    }
  }
  for (const image of images) {
    // 다른 이미지 안에서 펼친 것은 그 파일 아래에
    if (outerOf(image.key)) continue;
    const open = isUnfolded(image) || (!!q && hasHitInside(image));
    rows.push({ kind: 'image', key: image.key, depth: 0, image, open });
    if (open) pushContents(image, 1);
  }

  // (이미지가 없으면 찾기 줄도 없으므로 거르지 않음)
  files.forEach((file, i) => {
    if (!hasImages || hit(file.name))
      rows.push({ kind: 'plain', key: `file|${i}`, depth: 0, file });
  });

  // 전체 찾기의 대상: 지금 탭의 이미지, 아니면 고른 폴더의 이미지, 아니면 첫 이미지
  const target = [
    imageFor(activeData),
    images.find((i) => i.key === selected?.imageKey),
    ...images,
  ].find((i) => i?.info);

  const items = rows.filter((r): r is ItemRow => r.kind !== 'hint');
  const tabStop = items.some((r) => r.key === focusKey)
    ? focusKey
    : items[0]?.key;

  // ---- 동작 ----
  const source = activeData?.diskSource;
  const isActive = (place: DiskPlace) => isSourceOf(source, place);

  const shownZip = images.find((i) => i.key === selected?.imageKey);
  const selectedKey =
    selected &&
    (selected.path === '/' && shownZip && zipRoot(shownZip)
      ? rowOfImage(shownZip.key)
      : placeKey(selected));
  // 화살표를 누르면 고르지 않고 접고 펼치기만
  const chevron = (row: ItemRow, open?: boolean, hidden?: boolean) => (
    <Chevron
      $open={open}
      $hidden={hidden}
      onClick={(e) => {
        if (hidden || !expandable(row)) return;
        e.stopPropagation();
        setFocusKey(row.key);
        setOpen(row, !open);
      }}
    >
      <ChevronIcon />
    </Chevron>
  );

  const expandable = (row: ItemRow) =>
    row.kind === 'image' ||
    row.kind === 'folder' ||
    (row.kind === 'file' && row.open !== undefined) ||
    (row.kind === 'partition' && !!row.part.fs);

  const setOpen = (row: ItemRow, open: boolean) => {
    const image =
      row.kind === 'image'
        ? row.image
        : row.kind === 'file'
          ? row.inside
          : undefined;
    if (image) {
      setClosedImages((prev) => {
        const next = new Set(prev);
        if (open) next.delete(image.key);
        else next.add(image.key);
        return next;
      });
      // 모두 접은 뒤에 펼쳐도 목록을 읽게
      const zip = zipRoot(image);
      if (zip && open && !expanded.has(placeKey(zip))) toggle(zip);
    } else if (row.kind === 'file') {
      if (!open || opening.has(row.key)) return;
      setOpening((prev) => new Set(prev).add(row.key));
      void openInside(row.place, row.entry).finally(() =>
        setOpening((prev) => new Set([...prev].filter((k) => k !== row.key)))
      );
    }
    // 펼침 상태(expanded)를 기준으로: 찾기 중에는 맞는 항목이 있어 펼쳐 보이는 폴더도 있으므로
    // 보이는 상태(row.open)로 비교하면 접으려다 오히려 펼침에 넣게 됨
    else if (
      (row.kind === 'folder' || row.kind === 'partition') &&
      expanded.has(row.key) !== open
    )
      toggle(row.place);
  };

  const activate = (row: ItemRow) => {
    if (row.kind === 'file') {
      openFile(row.place, row.entry);
    } else if (row.kind === 'plain') {
      void showFile(row.file);
    } else if (
      row.kind === 'image' &&
      imageFor({ file: activeData?.file })?.key !== row.image.key
    ) {
      // 이미지 파일의 탭으로 (닫았으면 다시 엶), 이미 보고 있으면 아래에서 접고 펼침
      void showFile(row.image.file);
      openFiles(row.image.key);
    } else if (row.kind === 'more') {
      setShown((prev) => ({
        ...prev,
        [row.folder]: (prev[row.folder] ?? PAGE) + PAGE,
      }));
    } else if (row.kind === 'folder' || row.kind === 'partition') {
      if (row.kind === 'partition' && canUnlock(row.part))
        return askKey(row.place, row.part);
      if (!expandable(row)) return;
      // 처음 누르면 골라서(파일 목록 창) 펼치고, 고른 폴더를 다시 누르면 접고 펼침
      // 저절로 골라져 있었거나 목록이 보이지 않으면 (찾기 창, 헥스, 분석, 다른 탭) 접지 않고 목록을 보임
      if (row.key !== selectedKey || selected?.auto || upper !== 'files') {
        select(row.place);
        if (!row.open) setOpen(row, true);
      } else setOpen(row, !row.open);
    } else if (expandable(row)) {
      setOpen(row, !row.open);
    }
  };

  /** 닫은 줄과 함께 초점이 사라지면 남은 줄로 (키보드로 이어서 쓸 수 있게) */
  const keepFocus = () =>
    requestAnimationFrame(() => {
      if (document.activeElement === document.body)
        treeRef.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
    });

  const onKeyDown = (e: React.KeyboardEvent) => {
    // 줄 안의 단추(내려받기·닫기)에서 누른 키는 단추가 처리
    if ((e.target as HTMLElement).getAttribute('role') !== 'treeitem') return;
    const i = items.findIndex((r) => r.key === focusKey);
    if (i < 0) return;
    const row = items[i];
    const go = (j: number) => {
      const target = items[Math.max(0, Math.min(items.length - 1, j))];
      if (target) focusRow(target.key);
    };
    switch (e.key) {
      case 'ArrowDown':
        go(i + 1);
        break;
      case 'ArrowUp':
        go(i - 1);
        break;
      case 'Home':
        go(0);
        break;
      case 'End':
        go(items.length - 1);
        break;
      case 'ArrowRight':
        if (!expandable(row)) return;
        if ('open' in row && !row.open) setOpen(row, true);
        else if (items[i + 1]?.depth > row.depth) go(i + 1);
        break;
      case 'ArrowLeft':
        // 접을 수 있으면 접고, 아니면 상위 줄로 (찾기 중에 맞는 항목 때문에 펼쳐 보이는 폴더는 접을 수 없음)
        if (
          expandable(row) &&
          (row.kind === 'image'
            ? isUnfolded(row.image)
            : row.kind === 'file'
              ? !!row.inside && isUnfolded(row.inside)
              : expanded.has(row.key))
        )
          setOpen(row, false);
        else {
          const parent = items
            .slice(0, i)
            .findLastIndex((r) => r.depth < row.depth);
          if (parent >= 0) go(parent);
        }
        break;
      case 'Enter':
      case ' ':
        activate(row);
        break;
      default:
        return;
    }
    e.preventDefault();
  };

  // 마우스를 올리면 보이는 자세한 정보
  const tooltip = (entry: DiskEntry) =>
    [
      entryLabel(entry, t),
      shownName(entry.path),
      ...contentHints(entry, t),
      entry.encrypted &&
        !entry.closed &&
        t(entry.dir ? 'encryptedFolderHint' : 'encryptedHint'),
      !entry.dir && `${t('size')}: ${getBytes(entry.size)}`,
      entry.modified &&
        `${t('modified')}: ${entryDate(entry.modified, config.ui, entry.local)}`,
      entry.created &&
        `${t('created')}: ${entryDate(entry.created, config.ui, entry.local)}`,
      entry.changed &&
        `${t('changed')}: ${entryDate(entry.changed, config.ui, entry.local)}`,
      entry.accessed &&
        `${t('accessed')}: ${accessedDate(entry.accessed, config.ui, entry.local)}`,
      entry.local &&
        (entry.modified || entry.created || entry.accessed) &&
        t('noTimeZone'),
      entry.removed &&
        `${t('removed')}: ${entryDate(entry.removed, config.ui)}`,
      entry.link && `${t('link')}: ${shownName(entry.link)}`,
      entry.owner && `${t('owner')}: ${entry.owner}`,
      entry.id && `${t('mftId')}: ${mftNumber(entry)}`,
    ]
      .filter(Boolean)
      .join('\n');

  const renderRow = (row: Row) => {
    if (row.kind === 'hint')
      return (
        <Hint key={row.key} $depth={row.depth} $bad={row.bad} role="none">
          {row.text}
          {row.action && (
            <HintBtn type="button" onClick={row.action.run}>
              {row.action.label}
            </HintBtn>
          )}
        </Hint>
      );

    const guides = Array.from({ length: row.depth }, (_, i) => (
      <Guide key={i} />
    ));
    const open = 'open' in row ? row.open : undefined;
    const common = {
      'data-key': row.key,
      role: 'treeitem',
      'aria-level': row.depth + 1,
      'aria-expanded': expandable(row) ? open : undefined,
      tabIndex: row.key === tabStop ? 0 : -1,
      onClick: (e: React.MouseEvent) => {
        // 두 번 누른 것도 한 번으로 (열자마자 접히지 않게)
        if (e.detail > 1) return;
        setFocusKey(row.key);
        activate(row);
      },
    };
    const btnTab = row.key === tabStop ? 0 : -1;

    switch (row.kind) {
      case 'image': {
        const { image } = row;
        const info = image.info;
        const table = info
          ? info.table === 'none'
            ? t('noTable')
            : info.table.toUpperCase()
          : image.missing
            ? t('ewf')
            : t('loading');
        // E01은 압축을 푼 디스크 크기, 날 이미지는 파일 크기
        const size = info?.size ?? image.file.size;
        const tip = [
          shownName(image.file.name),
          image.segments.length > 0 &&
            t('segments', { count: image.segments.length + 1 }),
          `${table} · ${getBytes(size)}`,
          ...ewfDetails(info?.info).map(
            ({ key, value }) =>
              `${t(key)}: ${typeof value === 'number' ? entryDate(value, config.ui) : value}`
          ),
        ]
          .filter(Boolean)
          .join('\n');
        return (
          <TreeRow
            key={row.key}
            {...common}
            aria-label={shownName(image.file.name)}
            aria-selected={image.file === activeData?.file}
            $active={image.file === activeData?.file}
            $selected={row.key === selectedKey}
            title={tip}
            $muted={!info}
          >
            {chevron(row, open)}
            <IconBox $kind="disk">
              <DiskIcon />
            </IconBox>
            <Name $fit>{shownName(image.file.name)}</Name>
            <Meta $rest>
              {info?.format === 'ewf' && `${t('ewf')} · `}
              {table} · {formatBytes(size)}
            </Meta>
            <RowBtn
              aria-label={t('remove')}
              title={t('remove')}
              tabIndex={btnTab}
              disabled={isProcessing}
              onClick={(e) => {
                e.stopPropagation();
                setClosing({ image });
              }}
            >
              <CloseIcon />
            </RowBtn>
          </TreeRow>
        );
      }
      case 'partition': {
        const name = partitionName(row.part);
        return (
          <TreeRow
            key={row.key}
            {...common}
            aria-label={name}
            aria-disabled={(!row.part.fs && !canUnlock(row.part)) || undefined}
            title={[
              name,
              `${getBytes(row.part.size)} · ${row.part.type}`,
              row.part.unlocked &&
                `${t('unlocked')}: ${t(`unlockedBy.${row.part.unlocked}`)}`,
            ]
              .filter(Boolean)
              .join('\n')}
            $muted={!row.part.fs}
            $selected={row.key === selectedKey}
          >
            {guides}
            {chevron(row, open, !row.part.fs)}
            <IconBox $kind="disk">
              <PartitionIcon />
            </IconBox>
            <Name>{name}</Name>
            {row.part.encrypted && <LockIcon size={11} />}
            <Meta>{formatBytes(row.part.size)}</Meta>
          </TreeRow>
        );
      }
      case 'folder':
      case 'file': {
        const { entry } = row;
        const label = entryLabel(entry, t);
        const kind = fileKind(entry.name);
        return (
          <TreeRow
            key={row.key}
            {...common}
            aria-label={label}
            aria-selected={
              row.kind === 'file' ? isActive(row.place) : undefined
            }
            title={tooltip(entry)}
            $active={row.kind === 'file' && isActive(row.place)}
            $selected={row.key === selectedKey}
            $busy={row.kind === 'file' && busy}
          >
            {guides}
            {chevron(row, open, !expandable(row))}
            {row.kind === 'folder' ? (
              <IconBox $kind="folder">
                <FolderIcon open={open} />
              </IconBox>
            ) : (
              <IconBox $kind={kind}>
                <FileIcon kind={kind} />
              </IconBox>
            )}
            <Name $deleted={entry.deleted} $dim={kind === 'system'}>
              {shownName(entry.name)}
            </Name>
            {entry.encrypted && <LockIcon size={11} />}
            {row.kind === 'file' && (
              <>
                <Meta>{formatBytes(entry.size)}</Meta>
                <RowBtn
                  aria-label={t('download')}
                  title={t('download')}
                  tabIndex={btnTab}
                  onClick={(e) => {
                    e.stopPropagation();
                    download(row.place, entry);
                  }}
                >
                  <DownloadIcon />
                </RowBtn>
                {row.inside && (
                  <RowBtn
                    aria-label={t('remove')}
                    title={t('remove')}
                    tabIndex={btnTab}
                    disabled={isProcessing}
                    onClick={(e) => {
                      e.stopPropagation();
                      setClosing({ image: row.inside! });
                    }}
                  >
                    <CloseIcon />
                  </RowBtn>
                )}
              </>
            )}
          </TreeRow>
        );
      }
      case 'plain': {
        const { size } = row.file;
        const kind = fileKind(row.file.name);
        const name = shownName(row.file.name);
        const active = row.file === activeData?.file;
        return (
          <TreeRow
            key={row.key}
            {...common}
            aria-label={name}
            aria-selected={active}
            title={`${name}\n${t('size')}: ${getBytes(size)}`}
            $active={active}
          >
            <Chevron $hidden />
            <IconBox $kind={kind}>
              <FileIcon kind={kind} />
            </IconBox>
            <Name>{name}</Name>
            <Meta>{formatBytes(size)}</Meta>
            <RowBtn
              aria-label={t('remove')}
              title={t('remove')}
              tabIndex={btnTab}
              disabled={isProcessing}
              onClick={(e) => {
                e.stopPropagation();
                setClosing({ file: row.file });
              }}
            >
              <CloseIcon />
            </RowBtn>
          </TreeRow>
        );
      }
      case 'more':
        return (
          <TreeRow key={row.key} {...common} $muted>
            {guides}
            <Chevron $hidden />
            <Name>{t('more', { count: row.left })}</Name>
          </TreeRow>
        );
    }
  };

  return (
    // 열고 닫은 상태는 탭과 상관없이 하나 (탭을 바꿀 때마다 저절로 열리고 닫히지 않게)
    <Collapse key={shownCount} title={t('title')} open removePadding>
      {hasImages && (
        <Toolbar>
          <FilterInput
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setQuery('');
              if (e.key === 'ArrowDown' && items[0]) {
                e.preventDefault();
                focusRow(items[0].key);
              }
            }}
            placeholder={t('filter')}
            aria-label={t('filter')}
          />
          <ToolBtn
            type="button"
            title={t('searchAll')}
            aria-label={t('searchAll')}
            disabled={!target}
            onClick={() => target && openSearch(target.key)}
          >
            <SearchAllIcon />
          </ToolBtn>
          <ToolBtn
            type="button"
            title={t('collapseAll')}
            aria-label={t('collapseAll')}
            onClick={() => {
              collapseAll();
              // 파티션 줄이 없는 ZIP과, 안에서 펼친 것은 그 줄을 접음
              setClosedImages(
                (prev) =>
                  new Set([
                    ...prev,
                    ...images
                      .filter((i) => zipRoot(i) || outerOf(i.key))
                      .map((i) => i.key),
                  ])
              );
              setQuery('');
            }}
          >
            <CollapseAllIcon />
          </ToolBtn>
        </Toolbar>
      )}
      <TreeContainer
        ref={treeRef}
        role="tree"
        aria-label={t('title')}
        onKeyDown={onKeyDown}
        onFocus={(e) => {
          const key = (e.target as HTMLElement).dataset.key;
          if (key) setFocusKey(key);
        }}
        style={hasImages ? { height } : { minHeight: 0, maxHeight: height }}
      >
        {rows.map(renderRow)}
        {hasImages &&
          q &&
          items.every((r) => r.kind === 'image' || r.kind === 'partition') && (
            <Hint $depth={0} role="none">
              {t('noMatch')}
            </Hint>
          )}
      </TreeContainer>
      <input
        ref={segmentInput}
        type="file"
        multiple
        hidden
        onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = '';
          if (segmentTarget.current && files.length > 0)
            addSegments(segmentTarget.current, files);
        }}
      />
      {closing && (
        <ConfirmDialog
          {...('image' in closing
            ? {
                title: t('removeAsk', {
                  name: shownName(closing.image.file.name),
                }),
                text: t('removeText', {
                  count: tabsOf(closing.image.key).length,
                  inside: insideCount(closing.image.key),
                }),
                onConfirm: () => removeImage(closing.image.key),
              }
            : {
                title: t('removeAsk', { name: shownName(closing.file.name) }),
                text: t('removeText', {
                  count: Object.values(tabData).filter(
                    (tab) => tab.file === closing.file
                  ).length,
                  inside: 0,
                }),
                onConfirm: () => removeFile(closing.file),
              })}
          action={t('removeAction')}
          onClose={() => {
            setClosing(null);
            keepFocus();
          }}
        />
      )}
      {unlocking && (
        <UnlockDialog
          {...unlocking}
          onClose={() => {
            setUnlocking(null);
            keepFocus();
          }}
        />
      )}
      <DiskExportNote />
      {hasImages && (
        <ResizeHandle
          role="separator"
          aria-orientation="horizontal"
          aria-label={t('resize')}
          onPointerDown={(e) => startResize(e, treeRef.current)}
        />
      )}
    </Collapse>
  );
};

export default DiskTree;
