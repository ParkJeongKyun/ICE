'use client';

import { MAX_MATCHES } from '@/utils/byteSearch';
import { canFindLost } from '@/hooks/useDiskLost';
import { useEffect, useRef } from 'react';
import { useShowRange } from '@/hooks/useShowRange';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import { useWorker } from '@/contexts/WorkerContext/WorkerContext';
import { useProcess } from '@/contexts/ProcessContext/ProcessContext';
import {
  useDisk,
  usePartitionName,
  type DiskImage,
} from '@/contexts/DiskContext/DiskContext';
import type { DiskSource, PeInfo } from '@/types';
import type { HashType } from '@/types/worker/hash.worker.types';
import { MAX_DATE } from '@/utils/formatters';
import {
  extractStrings,
  hexDump,
  hexOffset,
  nextStringOffset,
  num,
  readBytes,
  truncate,
} from '@/utils/webMcp';
import { isPeFile } from '@/utils/fileType';
import {
  DISK_OPEN_LIMIT,
  ewfDetails,
  isoEntryTime,
  isPartial,
  isoTime,
  isZip,
  looksLikeDiskImage,
  mftNumber,
  skipsDeleted,
  unsearchedPartitions,
} from '@/utils/diskImage';
import { useBookmarks } from '@/contexts/BookmarkContext/BookmarkContext';
import { useYara } from '@/contexts/YaraContext/YaraContext';
import type { DiskEntry } from '@/types/worker/analysis.worker.types';
import { createScanTools } from './scanTools';
import {
  AGAIN,
  CALL_WAIT_MS,
  createPending,
  imageArg,
  json,
  partitionArg,
  patternsOf,
  READ_ONLY,
  sleep,
  tabArg,
  type AppState,
  type ToolDefinition,
} from './toolTypes';

/*
 * WebMCP: 브라우저의 AI 에이전트(Chrome 확장, Claude Code + Chrome DevTools MCP 등)가
 * ICE에 열어 둔 파일을 ICE 엔진으로 분석할 수 있도록 도구를 등록
 * https://developer.chrome.com/docs/ai/webmcp
 *
 * - document.modelContext(현재 이름), navigator.modelContext(이전 이름)가 있는 브라우저에서만 동작
 *   (실험 기능: Chrome origin trial 토큰은 NEXT_PUBLIC_WEBMCP_TOKEN)
 * - 파일은 이 페이지 안에서 분석하고 도구 결과만 에이전트에 전달
 * - 파일은 어떤 도구도 바꾸지 않음 (화면 이동, 탐색기, 북마크처럼 ICE의 화면만 바꿈)
 * - 도구 설명과 결과는 에이전트(모델)가 읽으므로 영어로 작성
 */

type ModelContext = {
  registerTool: (
    tool: ToolDefinition,
    options?: { signal?: AbortSignal }
  ) => Promise<void> | void;
};

const getModelContext = (): ModelContext | undefined => {
  const context =
    (document as unknown as { modelContext?: ModelContext }).modelContext ??
    (navigator as unknown as { modelContext?: ModelContext }).modelContext;
  return typeof context?.registerTool === 'function' ? context : undefined;
};

const MAX_HEX_BYTES = 4096;
const MAX_STRINGS_BYTES = 16 * 1024 * 1024;
// EXIF 태그 값 하나의 최대 글자 수 (MakerNote처럼 수십 KB인 값이 그대로 가지 않도록)
const MAX_EXIF_VALUE_CHARS = 1024;
// 폴더 목록 한 번에 돌려주는 최대 항목 수
const MAX_DISK_ENTRIES = 2000;
// 이미지 전체 찾기·타임라인에서 한 번에 돌려주는 최대 줄 수
const MAX_DISK_MATCHES = 500;
const DISK_KINDS = [
  'all',
  'file',
  'folder',
  'picture',
  'deleted',
  'encrypted',
  'mismatch',
] as const;
// 디스크 이미지를 여는 데 기다리는 최대 시간 (큰 NTFS·E01은 처음 읽는 데 오래 걸림)
const DISK_OPEN_WAIT_MS = 120_000;

/**
 * 폴더 항목을 에이전트가 읽기 좋은 모양으로 (시각은 ISO 문자열)
 * FAT 시각은 시간대 정보가 없어 Z 없는 벽시계 시각으로 주고 그렇다고 알림
 * 이름 속성($FILE_NAME)의 시각은 파일 하나를 볼 때만 (목록이 몇 배로 길어지지 않게)
 */
const entryJson = (e: DiskEntry, detail = false) => ({
  name: e.name,
  path: e.path,
  type: e.dir ? 'folder' : 'file',
  ...(!e.dir && { size: e.size }),
  ...(e.deleted && { deleted: true }),
  ...(e.truncated && {
    truncated:
      'part of the content is outside the (cut off) image and was filled with zeros',
  }),
  ...(e.suspect && {
    contentWarning:
      e.suspect === 'crc'
        ? 'the CRC-32 of the extracted content does not match the value stored in the ZIP'
        : 'the local header in the ZIP does not match the central directory',
  }),
  ...(e.closed && {
    cannotOpen:
      e.closed === 'password'
        ? 'encrypted with a password'
        : 'unsupported compression method',
  }),
  ...(e.overwritten && { overwritten: true }),
  ...(e.assumed && { contiguityAssumed: true }),
  ...(e.doubt && {
    contentDoubt:
      e.doubt === 'shared'
        ? 'another deleted file used the same clusters; the content may belong to that file'
        : e.doubt === 'cloud'
          ? 'an online-only file that was only partly downloaded; the missing parts read as zeros'
          : e.doubt === 'unproven'
            ? 'recovered from before a format; the content could not be confirmed to match the file name'
            : e.doubt === 'mixed'
              ? 'deleted file on a BitLocker volume that is not fully encrypted; the content may be wrong'
              : 'could not check whether another file now uses its space',
  }),
  ...(e.elsewhere === 'place'
    ? {
        contentPlaceUnknown:
          'where the content was on the disk could not be worked out (its record was erased, damaged or reused), so it cannot be opened',
      }
    : e.elsewhere && {
        contentNotInImage: `the content is not stored in this image (${e.elsewhere})`,
      }),
  ...(e.encrypted && { encrypted: 'EFS' }),
  ...(e.mismatch && { extensionMismatch: true, contentType: e.content }),
  ...(e.modified && { modified: isoTime(e.modified, e.local) }),
  ...(e.created && { created: isoTime(e.created, e.local) }),
  // (유닉스 계열은 권한이 함께 적힘)
  ...(e.changed && {
    [e.owner ? 'inodeChanged' : 'mftModified']: isoTime(e.changed, e.local),
  }),
  ...(e.removed && { deletedAt: isoTime(e.removed) }),
  ...(e.link && { linkTarget: e.link }),
  ...(e.owner && { permissionsAndOwner: e.owner }),
  ...(e.accessed && {
    accessed: isoEntryTime('accessed', e.accessed, e.local),
  }),
  ...(e.local &&
    (e.modified || e.created || e.accessed) && {
      timeZone: 'none (local wall-clock time, as stored by FAT)',
    }),
  ...(mftNumber(e) !== undefined && {
    [e.owner ? 'inode' : 'mftRecord']: mftNumber(e),
  }),
  ...(detail &&
    e.nameTimes && {
      fileNameTimes: Object.fromEntries(
        ['created', 'modified', 'mftModified', 'accessed'].map((key, i) => [
          key,
          e.nameTimes![i] ? isoTime(e.nameTimes![i]) : null,
        ])
      ),
    }),
});

/** 에이전트가 준 시각 (시간대를 적지 않으면 UTC) */
const utcMs = (value: unknown, name: string) => {
  if (value === undefined || value === '') return undefined;
  const [, day, time, zone] =
    /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)(Z|[+-]\d{2}:\d{2})?)?$/i.exec(
      String(value).trim()
    ) ?? [];
  const ms = Date.parse(
    `${day}T${time ?? '00:00'}${zone?.toUpperCase() ?? 'Z'}`
  );
  if (Number.isNaN(ms))
    throw new Error(
      `"${name}" must be an ISO time such as 2015-03-24T09:00:00Z.`
    );
  return ms;
};

/** 섹션 엔트로피의 평균은 패킹을 가리므로 뺌 (sections에 섹션마다 있음) */
const peBasic = ({ basic: { totalEntropy: _, ...basic } }: PeInfo) => basic;

function createTools(state: () => AppState): ToolDefinition[] {
  const scanning = createPending();
  /** 열린 파일이 없을 때 안내 (분석 중이면 잠시 뒤 다시 시도하도록) */
  const noFileMessage = () =>
    state().isAnalyzing
      ? 'No file is ready yet: ICE is still busy (loading its engine or analyzing a file that was just added). Try again in a moment.'
      : [
          'No file is open in ICE.',
          ...(state().disk.images.length
            ? ['Disk images are in the explorer: use ice_disk_list.']
            : []),
          state().disk.files.length
            ? `Closed files are listed in the explorer (${state()
                .disk.files.map((f) => f.name)
                .slice(0, 20)
                .join(', ')}): ask the user to click one there.`
            : 'Ask the user to drop a file onto the page first.',
        ].join(' ');

  /** 탭 키나 파일 이름으로 열린 파일을 찾음 (생략하면 지금 보이는 파일) */
  const resolveTab = (tab: unknown) => {
    const { tabData, activeKey } = state();
    const keys = Object.keys(tabData);
    if (!keys.length) throw new Error(noFileMessage());
    let key = activeKey;
    if (typeof tab === 'string' && tab) {
      const name = (k: string) => tabData[k].fileInfo.name;
      const exact = keys.filter((k) => k === tab || name(k) === tab);
      const named = exact.length
        ? exact
        : keys.filter((k) => name(k).toLowerCase() === tab.toLowerCase());
      // 이름이 같은 파일(사용자마다 있는 NTUSER.DAT 등)이 여럿이면 아무거나 고르지 않음
      if (named.length > 1)
        throw new Error(
          `Several open files are named "${tab}"; pass the tab key instead: ${named
            .map((k) => {
              const source = tabData[k].diskSource;
              return `${k}${source ? ` (${source.imageName}: ${source.entry.path})` : ''}`;
            })
            .join(', ')}.`
        );
      key = named[0] ?? '';
      if (!key)
        throw new Error(`No open file matches "${tab}". Use ice_list_files.`);
    }
    return { key, data: tabData[key] };
  };

  /** 이름이나 키가 이 이미지를 가리키는지 (이름은 대소문자 무시) */
  const matches = (image: DiskImage, name: string) =>
    image.key === name || image.file.name.toLowerCase() === name.toLowerCase();

  /** 탐색기의 디스크 이미지 (키나 파일 이름, 하나뿐이면 생략 가능) */
  const resolveImage = (image: unknown) => {
    const { images } = state().disk;
    if (!images.length)
      throw new Error(
        'No disk image is in the explorer. Use ice_disk_add with the tab of an open disk image file (raw/dd/img or E01).'
      );
    const name = typeof image === 'string' ? image : '';
    // 이름이 같은 이미지가 여럿이면 (다른 사건의 image.E01 등) 아무거나 고르지 않고 키를 받음
    const named = name ? images.filter((i) => matches(i, name)) : [];
    if (named.length > 1)
      throw new Error(
        `Several disk images are named "${name}"; pass the image key instead (see ice_disk_list).`
      );
    const found = name ? named[0] : images.length === 1 ? images[0] : undefined;
    if (!found)
      throw new Error(
        name
          ? `No disk image matches "${name}". Use ice_disk_list.`
          : 'Several disk images are open; pass "image" (see ice_disk_list).'
      );
    if (found.missing)
      throw new Error(
        `${found.file.name} is a split E01 image and its other files (E02, E03…) are missing. Ask the user to click "add remaining files" in the ICE explorer.`
      );
    if (!found.info)
      throw new Error(
        `${found.file.name} is still opening. Try again shortly.`
      );
    return { image: found, info: found.info };
  };

  /** 파티션 (생략하면 읽을 수 있는 첫 파티션) */
  const resolvePartition = (
    info: NonNullable<ReturnType<typeof resolveImage>['info']>,
    partition: unknown
  ) => {
    // 번호는 숫자 문자열("2")도 받되, 정수가 아니면 다른 파티션으로 넘어가지 않고 오류
    const given =
      partition !== undefined && partition !== null && partition !== '';
    const index = Number(partition);
    if (given && !Number.isInteger(index))
      throw new Error(
        '"partition" must be a partition index from ice_disk_list.'
      );
    const part = given
      ? info.partitions.find((p) => p.index === index)
      : info.partitions.find((p) => p.fs);
    if (!part)
      throw new Error(
        given
          ? `No partition ${index}. Use ice_disk_list.`
          : 'No partition with a supported filesystem (NTFS, FAT, exFAT, ext, HFS+, APFS, UFS, ISO 9660).'
      );
    if (!part.fs)
      throw new Error(
        part.encrypted
          ? `Partition ${part.index} is encrypted (${part.kind}). ${
              part.kind === 'BitLocker'
                ? 'The user can unlock it in the ICE explorer with its password or recovery key.'
                : 'ICE cannot decrypt it.'
            }`
          : `Partition ${part.index} has an unsupported filesystem (${part.kind || part.type || 'unknown'}).`
      );
    return part;
  };

  /**
   * 이미지 안 경로를 실제 항목으로 (폴더마다 대소문자 무시로 맞춤)
   * 엔진도 대소문자를 무시하지만 돌려주는 경로는 부른 쪽 표기를 따르므로,
   * 항목이 가진 실제 경로로 바꿔야 트리·탭과 같은 자리로 다뤄짐 (중복 탭·캐시가 생기지 않게)
   * 루트("/")는 null, 없으면 undefined
   */
  const resolveEntry = async (
    image: DiskImage,
    partition: number,
    path: string
  ): Promise<DiskEntry | null | undefined> => {
    let entry: DiskEntry | null = null;
    let dir = '/';
    // 이름에 /가 있으면 경로에는 다른 글자로 적혀 있음
    const partOf = (e: DiskEntry) => e.path.slice(e.path.lastIndexOf('/') + 1);
    for (const name of path.split('/').filter(Boolean)) {
      const list = await state().disk.listFolder({
        imageKey: image.key,
        partition,
        path: dir,
      });
      // 정확히 같은 이름을 먼저 (NTFS는 대소문자만 다른 이름이 함께 있을 수 있음)
      const lower = name.toLowerCase();
      const found =
        list?.find((e) => partOf(e) === name) ??
        list?.find((e) => partOf(e).toLowerCase() === lower);
      if (!found) return undefined;
      entry = found;
      dir = found.path;
    }
    return entry;
  };

  /** 다른 이미지 안에서 꺼낸 것이면 그 자리 */
  const insideJson = (outer?: DiskSource) =>
    outer && {
      takenFrom: {
        image: outer.imageKey,
        partition: outer.partition,
        path: outer.entry.path,
      },
    };
  /** 탐색기의 디스크 이미지 목록 (파티션, 파일시스템, 상태) */
  const imagesJson = (image?: unknown) => {
    const { disk } = state();
    const name = typeof image === 'string' ? image : '';
    return disk.images
      .filter((i) => !name || matches(i, name))
      .map((i) => ({
        image: i.key,
        name: i.file.name,
        files: [i.file, ...i.segments].map((f) => f.name),
        status: i.info ? 'open' : i.missing ? 'missingSegments' : 'opening',
        ...insideJson(disk.outerOf(i.key)),
        ...(i.info && {
          format: i.info.format,
          diskSize: i.info.size,
          partitionTable: i.info.table,
          ...(i.info.notes?.length && { partitionNotes: i.info.notes }),
          partitions: i.info.partitions.map((p) => ({
            index: p.index,
            name: state().partitionName(p),
            filesystem: p.fs || null,
            ...(p.kind && { unsupportedFilesystem: p.kind }),
            ...(p.encrypted && { encrypted: true }),
            ...(p.unlocked && { bitLockerUnlockedBy: p.unlocked }),
            ...(p.mixed && {
              encryptionWarning:
                'Parts of this BitLocker volume are not encrypted. The content of deleted files and unallocated space may be wrong.',
            }),
            // 없는 것과 구별하게
            ...(skipsDeleted(p.fs) && { deletedFilesSearched: false }),
            ...(p.also && {
              warning:
                p.also === 'UDF'
                  ? 'This disc also has a UDF filesystem, which ICE cannot read; files recorded only in UDF are not listed.'
                  : `Traces of another filesystem (${p.also}) are in the same place; the files shown may be from before a reformat.`,
            }),
            type: p.type,
            start: p.start,
            size: p.size,
            ...(p.label && { label: p.label }),
          })),
        }),
      }));
  };

  /** 이미지 안 경로 정리 ("DCIM/" → "/DCIM") */
  // (\는 바꾸지 않음: NTFS에는 \가 든 이름이 있을 수 있음)
  const diskPath = (path: unknown) =>
    '/' +
    String(path ?? '')
      .split('/')
      .filter(Boolean)
      .join('/');

  return [
    {
      name: 'ice_list_files',
      description:
        'List the files the user has opened in ICE (a browser-based forensic hex viewer). Shows each tab key, file name, size, the type detected from the file content, which analysis results are available, and for files taken out of a disk image, where they came from. Call this first.',
      inputSchema: { type: 'object', properties: {} },
      annotations: READ_ONLY,
      async execute() {
        const { tabData, activeKey, tabOrder } = state();
        const keys = [
          ...tabOrder.filter((k) => tabData[k]),
          ...Object.keys(tabData).filter((k) => !tabOrder.includes(k)),
        ];
        if (!keys.length) return noFileMessage();
        const { disk } = state();
        return json(
          keys.map((key) => {
            const { fileInfo, exifInfo, textChunkData, peData, diskSource } =
              tabData[key];
            const explorerImage = disk.imageFor({ file: tabData[key].file });
            return {
              tab: key,
              name: fileInfo.name,
              size: fileInfo.size,
              detectedType: fileInfo.mimeType || 'unknown',
              detectedExtension: fileInfo.extension || '',
              shownInViewer: key === activeKey,
              available: {
                exif: Boolean(exifInfo),
                pngText: Boolean(textChunkData),
                pe: Boolean(peData),
              },
              // 디스크 이미지 안에서 꺼낸 파일이면 그 위치
              ...(diskSource && {
                fromDiskImage: {
                  image: diskSource.imageName,
                  partition: diskSource.partition,
                  path: diskSource.entry.path,
                  ...(diskSource.entry.deleted && { deleted: true }),
                },
              }),
              // 탐색기에 추가된 디스크 이미지 (ice_disk_list로 둘러봄)
              ...(explorerImage && { diskImageInExplorer: explorerImage.key }),
            };
          })
        );
      },
    },
    {
      name: 'ice_read_hex',
      description: `Read bytes as a hex dump (offset, hex bytes, ASCII): of an open file, or with "image", of the disk inside a disk image at a disk offset (E01 decompressed, unlocked BitLocker volumes decrypted), such as an offset from ice_disk_content. Up to ${MAX_HEX_BYTES} bytes per call.`,
      inputSchema: {
        type: 'object',
        properties: {
          tab: tabArg,
          image: {
            type: 'string',
            description:
              'Disk image key or file name from ice_disk_list, to read the disk itself instead of a tab',
          },
          offset: {
            type: 'integer',
            minimum: 0,
            description: 'Start offset (decimal)',
          },
          length: {
            type: 'integer',
            minimum: 1,
            maximum: MAX_HEX_BYTES,
            description: 'Number of bytes (default 256)',
          },
        },
      },
      annotations: READ_ONLY,
      async execute(args) {
        const offset = num(args.offset, 0, 0, Number.MAX_SAFE_INTEGER);
        const length = num(args.length, 256, 1, MAX_HEX_BYTES);
        if (args.image) {
          if (args.tab)
            throw new Error('Pass either "image" or "tab", not both.');
          const { image, info } = resolveImage(args.image);
          if (offset >= info.size)
            throw new Error(`Offset is beyond the disk size (${info.size})`);
          const found = await state().disk.peek(image.key, offset, length);
          if (!found) throw new Error('ICE could not read the disk there.');
          return `${hexDump(found.bytes, offset)}${
            found.damaged
              ? '\n(part of this range is damaged in the E01 and shown as zeros)'
              : ''
          }`;
        }
        const { data } = resolveTab(args.tab);
        if (offset >= data.file.size)
          throw new Error(`Offset is beyond the file size (${data.file.size})`);
        return hexDump(await readBytes(data.file, offset, length), offset);
      },
    },
    {
      name: 'ice_search',
      description: `Search the whole open file for a text or hex pattern with the ICE engine and return matching offsets with surrounding bytes. Works on large files. Finds at most ${MAX_MATCHES} matches.`,
      inputSchema: {
        type: 'object',
        properties: {
          tab: tabArg,
          pattern: {
            type: 'string',
            description:
              'Text such as "Exif" (found in UTF-8, UTF-16LE, CP949 and CP1252), or hex such as "4D 5A ?? 00" (? is a wildcard digit)',
          },
          encoding: {
            type: 'string',
            enum: ['text', 'hex'],
            description: 'Default text',
          },
          ignoreCase: {
            type: 'boolean',
            description: 'Case-insensitive text search',
          },
          maxResults: {
            type: 'integer',
            minimum: 1,
            maximum: 1000,
            description: 'Default 50',
          },
        },
        required: ['pattern'],
      },
      annotations: READ_ONLY,
      async execute(args) {
        const { analysisManager } = state();
        if (!analysisManager)
          throw new Error(
            'The ICE engine is still loading. Try again shortly.'
          );
        const { data } = resolveTab(args.tab);
        const { query, patterns } = patternsOf(args);
        const maxResults = num(args.maxResults, 50, 1, MAX_MATCHES);
        const { data: found } = await analysisManager.execute('SEARCH', {
          file: data.file,
          patterns,
        });
        const shown = found.matches.slice(0, maxResults);
        return json({
          pattern: query,
          searchedAs: [...new Set(patterns.map((p) => p.encoding))],
          totalMatches: found.matches.length,
          ...(found.next && {
            note: `Search stopped at ${MAX_MATCHES} matches; there are more.`,
          }),
          matches: shown.slice(0, 10).map((m) => ({
            offset: m.index,
            offsetHex: '0x' + m.index.toString(16).toUpperCase(),
            length: m.length,
            encoding: m.encoding,
            context: hexDump(
              m.bytes.subarray(Math.max(0, m.at - 8), m.at + m.length + 8),
              m.index - Math.min(8, m.at)
            ),
          })),
          moreOffsets: shown.slice(10).map((m) => m.index),
        });
      },
    },
    {
      name: 'ice_get_metadata',
      description:
        "Get the analysis results ICE already computed for an open file: EXIF tags with their file offsets and GPS location (images), PNG text chunks, a Windows PE summary, and for disk images or files taken out of them, the partitions, E01 acquisition details and the file's path and timestamps inside the image.",
      inputSchema: { type: 'object', properties: { tab: tabArg } },
      annotations: READ_ONLY,
      async execute(args) {
        const { data } = resolveTab(args.tab);
        const { exifInfo, textChunkData, peData, fileInfo, diskSource } = data;
        const { disk } = state();
        const image = disk.imageFor({ file: data.file });
        return json({
          // 디스크 이미지에서 꺼낸 파일의 시각은 fromDiskImage에 시간대 표시와 함께
          file: diskSource
            ? { ...fileInfo, lastModified: undefined }
            : fileInfo,
          // done이 아니면 아래의 null은 '정보 없음'이 아니라 '확인하지 못함'
          analysis: data.analysis,
          // 디스크 이미지 안에서 꺼낸 파일: 이미지 안 위치와 파일시스템의 시각
          fromDiskImage: diskSource
            ? {
                image: diskSource.imageName,
                partition: state().partitionName(diskSource.partitionInfo),
                ...entryJson(diskSource.entry, true),
              }
            : null,
          // 탐색기에 추가된 디스크 이미지: 형식, 파티션, E01 취득 정보
          diskImage: image?.info
            ? {
                format: image.info.format,
                diskSize: image.info.size,
                partitionTable: image.info.table,
                partitions: image.info.partitions,
                ...(image.info.notes?.length && {
                  partitionNotes: image.info.notes,
                }),
                acquisition: Object.fromEntries(
                  ewfDetails(image.info.info).map(({ key, value }) => [
                    key,
                    typeof value === 'number' && Math.abs(value) <= MAX_DATE
                      ? new Date(value).toISOString()
                      : value,
                  ])
                ),
              }
            : null,
          // 썸네일(base64)은 크기만 남김
          exif: exifInfo
            ? {
                ...exifInfo,
                thumbnail: exifInfo.thumbnail
                  ? exifInfo.thumbnailMade
                    ? '(none in the file; ICE shows a preview it made from the image)'
                    : `(base64 image, ${exifInfo.thumbnail.length} chars, omitted)`
                  : '',
                tagInfos: exifInfo.tagInfos?.map((tag) => ({
                  ...tag,
                  data: truncate(tag.data, MAX_EXIF_VALUE_CHARS),
                })),
              }
            : null,
          pngText: textChunkData ?? null,
          pe: peData
            ? {
                note: 'Use ice_get_pe for full sections, imports, certificates.',
                basic: peBasic(peData),
              }
            : null,
        });
      },
    },
    {
      name: 'ice_get_pe',
      description:
        'Get Windows PE (EXE/DLL/SYS) structures ICE parsed for an open file. Results can be large, so choose parts.',
      inputSchema: {
        type: 'object',
        properties: {
          tab: tabArg,
          parts: {
            type: 'array',
            items: { type: 'string' },
            description:
              'Any of: basic, dosHeader, richHeader, fileHeader, optionalHeader, dataDirectories, sections, imports, exports, debug, security, certificates, versionInfo, tls, hashes. Default: basic, fileHeader, sections, imports, certificates, versionInfo',
          },
        },
      },
      annotations: READ_ONLY,
      async execute(args) {
        const { data } = resolveTab(args.tab);
        if (!data.peData) {
          // 실행 파일이 아니거나, 분석하지 못했거나, 너무 커서 분석하지 않음
          throw new Error(
            isPeFile(
              data.fileInfo.mimeType ?? '',
              data.fileInfo.extension ?? ''
            )
              ? data.analysis === 'done' || data.analysis === 'failed'
                ? 'ICE analyzed this file but could not parse its PE structure; it may be damaged. Inspect the bytes with ice_read_hex.'
                : data.analysis === 'loading'
                  ? 'The PE engine is still loading. Ask the user to open the file again shortly.'
                  : 'This executable is larger than 256 MB, so ICE does not analyze its PE structure. Inspect the bytes with ice_read_hex.'
              : 'This file is not a Windows executable, so there is no PE analysis.'
          );
        }
        const parts =
          Array.isArray(args.parts) && args.parts.length
            ? args.parts.map(String)
            : [
                'basic',
                'fileHeader',
                'sections',
                'imports',
                'certificates',
                'versionInfo',
              ];
        const pe: Record<string, unknown> = {
          ...data.peData,
          basic: peBasic(data.peData),
        };
        return json(Object.fromEntries(parts.map((p) => [p, pe[p] ?? null])));
      },
    },
    {
      name: 'ice_strings',
      description:
        'Extract printable ASCII and UTF-16LE strings with their offsets from a range of an open file. Useful for finding URLs, paths and commands.',
      inputSchema: {
        type: 'object',
        properties: {
          tab: tabArg,
          offset: {
            type: 'integer',
            minimum: 0,
            description: 'Start offset (default 0)',
          },
          length: {
            type: 'integer',
            minimum: 1,
            maximum: MAX_STRINGS_BYTES,
            description: 'Bytes to scan (default and maximum 16 MiB)',
          },
          minLength: {
            type: 'integer',
            minimum: 3,
            maximum: 64,
            description: 'Default 6',
          },
          limit: {
            type: 'integer',
            minimum: 1,
            maximum: 2000,
            description: 'Default 300',
          },
        },
      },
      annotations: READ_ONLY,
      async execute(args) {
        const { data } = resolveTab(args.tab);
        const offset = num(args.offset, 0, 0, Number.MAX_SAFE_INTEGER);
        const length = num(
          args.length,
          MAX_STRINGS_BYTES,
          1,
          MAX_STRINGS_BYTES
        );
        const limit = num(args.limit, 300, 1, 2000);
        const found = extractStrings(
          await readBytes(data.file, offset, length),
          offset,
          num(args.minLength, 6, 3, 64),
          limit
        );
        const end = Math.min(offset + length, data.file.size);
        // 다 보지 못했으면 '그런 문자열은 없음'으로 오해하지 않게 알림
        const notes = [
          found.length >= limit &&
            `Stopped at ${limit} strings; there may be more. Continue with offset=${nextStringOffset(found)}.`,
          found.length < limit &&
            end < data.file.size &&
            `Scanned only bytes ${offset}-${end} of ${data.file.size}. Continue with offset=${end}.`,
        ].filter(Boolean);
        return [
          found
            .map(
              (s) => `${hexOffset(s.offset)} ${s.encoding.padEnd(7)} ${s.value}`
            )
            .join('\n') || '(no strings found in this range)',
          ...notes,
        ].join('\n');
      },
    },
    {
      name: 'ice_hash',
      description:
        'Compute a hash of a whole open file (md5, sha1, sha256 or sha512).',
      inputSchema: {
        type: 'object',
        properties: {
          tab: tabArg,
          algorithm: {
            type: 'string',
            enum: ['md5', 'sha1', 'sha256', 'sha512'],
            description: 'Default sha256',
          },
        },
      },
      annotations: READ_ONLY,
      async execute(args) {
        const { hashManager } = state();
        if (!hashManager)
          throw new Error('The hash worker is not ready. Try again shortly.');
        const { key, data } = resolveTab(args.tab);
        const hashType = (
          ['md5', 'sha1', 'sha256', 'sha512'].includes(String(args.algorithm))
            ? args.algorithm
            : 'sha256'
        ) as HashType;
        const result = await hashManager.execute('PROCESS_HASH', {
          file: data.file,
          hashType,
        });
        const { diskSource } = data;
        return json({
          tab: key,
          name: data.fileInfo.name,
          size: data.file.size,
          ...(diskSource && {
            fromDiskImage: {
              image: diskSource.imageName,
              ...entryJson(diskSource.entry),
            },
          }),
          algorithm: hashType,
          hash: result.data.hash,
        });
      },
    },
    {
      name: 'ice_disk_list',
      description: `Browse disk images (raw/dd/img or E01) in ICE's explorer, like FTK Imager's evidence tree. Without "image" (or with an image but no "path"), lists the images with their partitions and filesystems. With "path", lists that folder of a partition: name, size, timestamps, MFT record, and deleted files ("overwritten": true means another file now uses its space, so the content may not be the original; "contiguityAssumed": true means the fragment positions are lost and the file was read as one contiguous run; FAT deleted entries, NTFS records no longer in use; NTFS orphans are under "/$OrphanFiles"). At most ${MAX_DISK_ENTRIES} entries per call.`,
      inputSchema: {
        type: 'object',
        properties: {
          image: imageArg,
          partition: partitionArg,
          path: {
            type: 'string',
            description:
              'Folder inside the partition, such as "/" or "/Windows/System32"',
          },
          start: {
            type: 'integer',
            minimum: 0,
            description: 'Skip this many entries (for folders with many files)',
          },
        },
      },
      annotations: READ_ONLY,
      async execute(args) {
        const { disk } = state();
        if (args.path === undefined || args.path === '') {
          if (!disk.images.length) resolveImage(undefined);
          const list = imagesJson(args.image);
          if (!list.length)
            throw new Error(
              `No disk image matches "${args.image}". Use ice_disk_list without arguments.`
            );
          return json(list);
        }
        const { image, info } = resolveImage(args.image);
        const part = resolvePartition(info, args.partition);
        const asked = diskPath(args.path);
        const folder = await resolveEntry(image, part.index, asked);
        if (folder === undefined || (folder && !folder.dir))
          throw new Error(
            `Cannot read folder "${asked}" (not found or not a folder).`
          );
        const path = folder?.path ?? '/';
        const entries = await disk.listFolder({
          imageKey: image.key,
          partition: part.index,
          path,
        });
        if (!entries) throw new Error(`Cannot read folder "${path}".`);
        const start = num(args.start, 0, 0, Number.MAX_SAFE_INTEGER);
        const page = entries.slice(start, start + MAX_DISK_ENTRIES);
        return json({
          image: image.file.name,
          partition: part.index,
          path,
          total: entries.length,
          ...(isPartial(entries) && {
            warning:
              'This folder is damaged or cut off and was read only in part; entries may be missing.',
          }),
          // 빈 자리에서 찾는 것은 오래 걸릴 수 있어 따로 시작함
          ...(path === '/' &&
            canFindLost(part.fs) &&
            !entries.some((e) => e.name === '$OrphanFiles') && {
              note: 'Folders from before a quick format are not listed. Use ice_disk_find_lost to look for them; ICE then puts what it finds under /$OrphanFiles.',
            }),
          deleted: entries.filter((e) => e.deleted).length,
          ...(start + page.length < entries.length && {
            next: `Call again with start=${start + page.length} for more.`,
          }),
          entries: page.map((e) => entryJson(e)),
        });
      },
    },
    {
      name: 'ice_disk_search',
      description: `Search every folder of a disk image by name, or build a timeline of all file times. The first call reads the whole image (seconds to minutes) and returns "running" until it is done; call again with the same arguments. Results cover all readable partitions, including deleted files. With "timeline": true, each row is one moment of one file with the kinds of times recorded then (NTFS "changed" is the MFT record change; "name…" are the $FILE_NAME times), oldest first. Times without a time zone (FAT) are ordered as if they were UTC. At most ${MAX_DISK_MATCHES} rows per call. If "warning" is present, some files are missing from the results.`,
      inputSchema: {
        type: 'object',
        properties: {
          image: imageArg,
          text: {
            type: 'string',
            description:
              'Part of a file name, or a whole-name pattern with * and ? (*.docx). With a "/", matches the path instead.',
          },
          kind: {
            type: 'string',
            enum: [...DISK_KINDS],
            description:
              'Default all. "mismatch": files whose content is a different format than their extension says (the first use reads the start of every file, which takes longer). A mismatch is a lead, not proof of hiding.',
          },
          timeline: { type: 'boolean', description: 'Default false' },
          from: {
            type: 'string',
            description:
              'Timeline only: ISO time to start at (UTC when no offset is given)',
          },
          to: {
            type: 'string',
            description: 'Timeline only: ISO time to stop before',
          },
          fileNameTimes: {
            type: 'boolean',
            description:
              'Timeline only: also include the $FILE_NAME times (default false)',
          },
          newestFirst: { type: 'boolean', description: 'Timeline only' },
          start: {
            type: 'integer',
            minimum: 0,
            description: 'Skip this many rows',
          },
        },
      },
      annotations: READ_ONLY,
      async execute(args) {
        const { image, info } = resolveImage(args.image);
        const timeline = args.timeline === true;
        const kind = DISK_KINDS.find((k) => k === (args.kind ?? 'all'));
        if (!kind)
          throw new Error(`"kind" must be one of ${DISK_KINDS.join(', ')}.`);
        const start = num(args.start, 0, 0, Number.MAX_SAFE_INTEGER);
        const scan = state().disk.scans[image.key]?.status;
        scanning.check(
          image.key,
          scan === 'running' || scan === 'done',
          scan === 'failed'
        );
        const pending = state().disk.query(
          image.key,
          {
            view: timeline ? 'timeline' : 'search',
            text: typeof args.text === 'string' ? args.text : '',
            kind,
            timeZone: 'utc',
            ...(timeline
              ? {
                  from: utcMs(args.from, 'from'),
                  to: utcMs(args.to, 'to'),
                  nameTimes: args.fileNameTimes === true,
                  desc: args.newestFirst === true,
                }
              : { sort: 'path' as const }),
          },
          start,
          MAX_DISK_MATCHES
        );
        // 그만 기다려도 읽기는 이어지고, 다음에 부르면 그것을 기다림
        const found = await Promise.race([
          pending,
          sleep(CALL_WAIT_MS).then(() => 'running' as const),
        ]);
        if (found === 'running') {
          scanning.add(image.key);
          return json({
            status: found,
            foldersRead: state().disk.scans[image.key]?.folders ?? 0,
            next: AGAIN,
          });
        }
        if (!found)
          throw new Error(
            'ICE could not read the whole image, or the user cancelled it.'
          );
        const missing = [
          found.unread &&
            `${found.unread} folders could not be read or were read only in part`,
          ...unsearchedPartitions(info).map(
            (p) =>
              `partition ${p.index} was not searched (${p.kind || p.type || 'unknown'}${p.encrypted ? ', encrypted' : ''})`
          ),
          kind === 'mismatch' &&
            found.unchecked > 0 &&
            `${found.unchecked} files were not checked (unreadable, encrypted or overwritten)`,
          found.cappedAt &&
            `only the first ${found.cappedAt} items were indexed`,
        ].filter(Boolean);
        const next = start + found.rows.length;
        return json({
          image: image.file.name,
          total: found.total,
          ...(found.omitted && {
            withoutOwnTimes: `${found.omitted} more matching files have no recorded time or are alternate data streams; search without "timeline" to list them.`,
          }),
          ...(missing.length && { warning: `${missing.join('; ')}.` }),
          ...(next < found.total &&
            found.rows.length && {
              next: `Call again with start=${next} for more.`,
            }),
          rows: found.rows.map(({ partition, entry, event }) =>
            event
              ? {
                  // 날짜만 아는 시각(FAT 접근)은 늘 혼자 한 줄
                  time: isoEntryTime(event.keys[0], event.ms, entry.local),
                  times: event.keys,
                  partition,
                  path: entry.path,
                  ...(!entry.dir && { size: entry.size }),
                  ...(entry.deleted && { deleted: true }),
                  ...(entry.local && { timeZone: 'none' }),
                }
              : { partition, ...entryJson(entry) }
          ),
        });
      },
    },
    {
      name: 'ice_disk_add',
      description:
        "Add an open file that is a disk image (raw/dd/img with an MBR, GPT or Apple partition map, or a single NTFS, FAT, exFAT, ext, HFS+, APFS, UFS or ISO 9660 volume, or E01) or a ZIP archive (including Office documents, APK and JAR) to ICE's explorer so ice_disk_list and ice_disk_open can browse it. Waits until the image is open. For a split E01, other open tabs of the same image (E02, E03…) are included.",
      inputSchema: { type: 'object', properties: { tab: tabArg } },
      annotations: { readOnlyHint: false, consequentialHint: false },
      async execute(args) {
        const { data } = resolveTab(args.tab);
        if (!(await isZip(data.file)) && !(await looksLikeDiskImage(data.file)))
          throw new Error(
            `${data.fileInfo.name} does not look like a disk image or a ZIP (no partition table, known filesystem, E01 or ZIP header).`
          );
        const key = state().disk.addImage(data.file);
        for (let waited = 0; waited < DISK_OPEN_WAIT_MS; waited += 250) {
          const image = state().disk.images.find((i) => i.key === key);
          if (!image && waited > 0)
            throw new Error(
              `ICE could not open ${data.fileInfo.name}: either no partition table or supported filesystem was found, or the disk engine failed to load (ICE shows the reason to the user).`
            );
          if (image?.missing)
            return `${image.file.name} is a split E01 image and its other files (E02, E03…) are missing. Ask the user to open them in ICE, or to click "add remaining files" in the explorer.`;
          if (image?.info) return json(imagesJson(key));
          await sleep(250);
        }
        throw new Error(
          'The disk image is still opening. Check ice_disk_list shortly.'
        );
      },
    },
    {
      name: 'ice_disk_open',
      description: `Open a file from inside a disk image as a new ICE tab (or switch to it if it is already open), so ice_read_hex, ice_search, ice_strings, ice_hash and ice_get_metadata can analyze it. Deleted files can be opened too; their content is recovered from where it was stored and may be partly overwritten. Files inside E01 images or BitLocker volumes and NTFS-compressed files are limited to ${DISK_OPEN_LIMIT / 1024 / 1024 / 1024} GB.`,
      inputSchema: {
        type: 'object',
        properties: {
          image: imageArg,
          partition: partitionArg,
          path: {
            type: 'string',
            description: 'File path inside the partition, from ice_disk_list',
          },
        },
        required: ['path'],
      },
      annotations: { readOnlyHint: false, consequentialHint: false },
      async execute(args) {
        const { disk } = state();
        const { image, info } = resolveImage(args.image);
        const part = resolvePartition(info, args.partition);
        const path = diskPath(args.path);
        const entry = await resolveEntry(image, part.index, path);
        if (!entry)
          throw new Error(
            `No file "${path}" in partition ${part.index}. Use ice_disk_list.`
          );
        if (entry.dir)
          throw new Error(
            `"${path}" is a folder. Use ice_disk_list to list it.`
          );
        const tab = await disk.openFile(
          { imageKey: image.key, partition: part.index, path: entry.path },
          entry
        );
        if (!tab)
          throw new Error(
            `ICE could not read "${path}"${entry.size > DISK_OPEN_LIMIT ? ' (too large to open from this image)' : ''}.`
          );
        // 방금 연 탭은 다음에 그릴 때 상태에 나타남
        for (let i = 0; i < 40 && !state().tabData[tab]; i++) await sleep(25);
        return json({
          tab,
          // 연 뒤에 알게 되는 것까지 (잘려 일부가 0으로 채워짐, ZIP의 CRC와 다름)
          ...entryJson(state().tabData[tab]?.diskSource?.entry ?? entry),
          ...(entry.deleted && {
            note: entry.assumed
              ? 'Recovered from a deleted entry whose position data was lost; it was read as one contiguous run and may be wrong or partly overwritten.'
              : 'Recovered from a deleted entry; the content may be partly overwritten.',
          }),
          ...(entry.encrypted && {
            encrypted: 'EFS: the bytes shown are ciphertext, not the content',
          }),
        });
      },
    },
    {
      name: 'ice_show_offset',
      description:
        "Show a byte range to the user: switch ICE's hex viewer to the file and scroll to and highlight the range. Changes only what is displayed, never the file.",
      inputSchema: {
        type: 'object',
        properties: {
          tab: tabArg,
          offset: { type: 'integer', minimum: 0, description: 'Start offset' },
          length: {
            type: 'integer',
            minimum: 1,
            description: 'Bytes to highlight (default 1)',
          },
        },
        required: ['offset'],
      },
      annotations: { readOnlyHint: false, consequentialHint: false },
      async execute(args) {
        const { key, data } = resolveTab(args.tab);
        const offset = num(args.offset, 0, 0, Number.MAX_SAFE_INTEGER);
        if (offset >= data.file.size)
          throw new Error(`Offset is beyond the file size (${data.file.size})`);
        const length = num(args.length, 1, 1, data.file.size - offset);
        await state().showRange(key, offset, length);
        return `Showing ${data.fileInfo.name} at offset ${offset} (0x${offset.toString(16).toUpperCase()}), ${length} byte(s) highlighted.`;
      },
    },
    ...createScanTools(state, {
      tab: resolveTab,
      image: resolveImage,
      partition: resolvePartition,
    }),
  ];
}

/** 메인 화면에 붙여 WebMCP 도구를 등록 (화면에는 아무것도 그리지 않음) */
export default function WebMcpTools() {
  const { tabData, activeKey, tabOrder } = useTab();
  const { analysisManager, hashManager } = useWorker();
  const showRange = useShowRange();
  const { isAnalysisProcessing } = useProcess();
  const disk = useDisk();
  const partitionName = usePartitionName();
  const yara = useYara();
  const bookmarks = useBookmarks();

  const stateRef = useRef<AppState | null>(null);
  // 도구는 한 번만 등록하고, 실행할 때마다 최신 상태를 읽음
  useEffect(() => {
    stateRef.current = {
      tabData,
      activeKey,
      tabOrder,
      analysisManager,
      hashManager,
      isAnalyzing: isAnalysisProcessing,
      showRange,
      disk,
      partitionName,
      yara,
      bookmarks,
    };
  });

  useEffect(() => {
    const modelContext = getModelContext();
    if (!modelContext) return;
    const controller = new AbortController();
    for (const tool of createTools(() => stateRef.current!)) {
      // 도구에서 오류가 나면 브라우저는 원인 없이 "실행 실패"로만 전달하므로
      // 에이전트가 원인을 보고 다시 시도할 수 있도록 오류도 결과 문장으로 돌려줌
      const execute: ToolDefinition['execute'] = async (args) => {
        try {
          // 초기 WebMCP는 입력을 JSON 문자열로 넘김 (Chrome 155부터 객체)
          const input = typeof args === 'string' ? JSON.parse(args) : args;
          return await tool.execute(input ?? {});
        } catch (error) {
          return `Error: ${error instanceof Error ? error.message : String(error)}`;
        }
      };
      // 브라우저 구현에 따라 바로 throw하거나 거부된 Promise를 돌려주므로 둘 다 처리
      // (등록 실패가 메인 화면 오류로 번지지 않도록)
      const warn = (error: unknown) =>
        console.warn(`[WebMCP] ${tool.name} registration failed:`, error);
      try {
        Promise.resolve(
          modelContext.registerTool(
            { ...tool, execute },
            { signal: controller.signal }
          )
        ).catch(warn);
      } catch (error) {
        warn(error);
      }
    }
    return () => controller.abort();
  }, []);

  return null;
}
