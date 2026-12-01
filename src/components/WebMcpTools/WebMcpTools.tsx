'use client';

import { useEffect, useRef } from 'react';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import { useWorker } from '@/contexts/WorkerContext/WorkerContext';
import { useRefs } from '@/contexts/RefContext/RefContext';
import { useProcess } from '@/contexts/ProcessContext/ProcessContext';
import {
  useDisk,
  usePartitionName,
  type DiskImage,
} from '@/contexts/DiskContext/DiskContext';
import type { TabData, TabKey } from '@/types';
import type { HashType } from '@/types/worker/hash.worker.types';
import {
  extractStrings,
  hexDump,
  hexOffset,
  num,
  patternBytes,
  readBytes,
  truncate,
} from '@/utils/webMcp';
import { isPeFile } from '@/utils/fileType';
import {
  DISK_OPEN_LIMIT,
  ewfDetails,
  isoTime,
  looksLikeDiskImage,
  mftNumber,
} from '@/utils/diskImage';
import type { DiskEntry } from '@/types/worker/analysis.worker.types';

/*
 * WebMCP: 브라우저의 AI 에이전트(Chrome 확장, Claude Code + Chrome DevTools MCP 등)가
 * ICE에 열어 둔 파일을 ICE 엔진으로 분석할 수 있도록 도구를 등록
 * https://developer.chrome.com/docs/ai/webmcp
 *
 * - document.modelContext(현재 이름), navigator.modelContext(이전 이름)가 있는 브라우저에서만 동작
 *   (실험 기능: Chrome origin trial 토큰은 NEXT_PUBLIC_WEBMCP_TOKEN)
 * - 파일은 이 페이지 안에서 분석하고 도구 결과만 에이전트에 전달
 * - 헥스 뷰어 위치 이동 외에는 모두 읽기 전용
 * - 도구 설명과 결과는 에이전트(모델)가 읽으므로 영어로 작성
 */

type ToolAnnotations = {
  readOnlyHint?: boolean;
  untrustedContentHint?: boolean;
  consequentialHint?: boolean;
};

type ToolDefinition = {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (args: Record<string, unknown>) => Promise<string>;
  annotations?: ToolAnnotations;
};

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

/** 도구가 실행될 때 읽는 최신 화면 상태 */
type AppState = {
  tabData: TabData;
  activeKey: TabKey;
  tabOrder: TabKey[];
  setActiveKey: (key: TabKey) => void;
  analysisManager: ReturnType<typeof useWorker>['analysisManager'];
  hashManager: ReturnType<typeof useWorker>['hashManager'];
  // 엔진을 불러오거나 막 추가한 파일을 분석하는 중 (분석이 끝나야 탭이 생김)
  isAnalyzing: boolean;
  scrollTo: (offset: number, length: number) => void;
  // 디스크 이미지 탐색기 (이미지 목록, 폴더 읽기, 파일 열기)
  disk: ReturnType<typeof useDisk>;
  partitionName: ReturnType<typeof usePartitionName>;
};

// 파일에서 나온 값이 들어 있는 결과: 에이전트가 그 안의 지시문을 따르지 않도록 표시
const READ_ONLY: ToolAnnotations = {
  readOnlyHint: true,
  untrustedContentHint: true,
};

const MAX_HEX_BYTES = 4096;
const MAX_STRINGS_BYTES = 16 * 1024 * 1024;
// 엔진이 돌려주는 최대 검색 결과 수 (이만큼 찾으면 더 있을 수 있음)
const ENGINE_MAX_MATCHES = 1000;
// EXIF 태그 값 하나의 최대 글자 수 (MakerNote처럼 수십 KB인 값이 그대로 가지 않도록)
const MAX_EXIF_VALUE_CHARS = 1024;
// 폴더 목록 한 번에 돌려주는 최대 항목 수
const MAX_DISK_ENTRIES = 2000;
// 디스크 이미지를 여는 데 기다리는 최대 시간 (큰 NTFS·E01은 처음 읽는 데 오래 걸림)
const DISK_OPEN_WAIT_MS = 120_000;

const json = (value: unknown) => JSON.stringify(value, null, 2);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * 폴더 항목을 에이전트가 읽기 좋은 모양으로 (시각은 ISO 문자열)
 * FAT 시각은 시간대 정보가 없어 Z 없는 벽시계 시각으로 주고 그렇다고 알림
 */
const entryJson = (e: DiskEntry) => ({
  name: e.name,
  path: e.path,
  type: e.dir ? 'folder' : 'file',
  ...(!e.dir && { size: e.size }),
  ...(e.deleted && { deleted: true }),
  ...(e.modified && { modified: isoTime(e.modified, e.local) }),
  ...(e.created && { created: isoTime(e.created, e.local) }),
  ...(e.accessed && { accessed: isoTime(e.accessed, e.local) }),
  ...(e.local &&
    (e.modified || e.created || e.accessed) && {
      timeZone: 'none (FAT stores local wall-clock time)',
    }),
  ...(mftNumber(e) !== undefined && { mftRecord: mftNumber(e) }),
});

const imageArg = {
  type: 'string',
  description:
    'Disk image key or file name from ice_disk_list. Omit when only one image is in the explorer.',
};
const partitionArg = {
  type: 'integer',
  minimum: 0,
  description:
    'Partition index from ice_disk_list. Omit to use the first partition with a readable filesystem.',
};

const tabArg = {
  type: 'string',
  description:
    'Tab key or file name from ice_list_files. Omit to use the file currently shown.',
};

function createTools(state: () => AppState): ToolDefinition[] {
  /** 열린 파일이 없을 때 안내 (분석 중이면 잠시 뒤 다시 시도하도록) */
  const noFileMessage = () =>
    state().isAnalyzing
      ? 'No file is ready yet: ICE is still busy (loading its engine or analyzing a file that was just added). Try again in a moment.'
      : 'No file is open in ICE. Ask the user to drop a file onto the page first.';

  /** 탭 키나 파일 이름으로 열린 파일을 찾음 (생략하면 지금 보이는 파일) */
  const resolveTab = (tab: unknown) => {
    const { tabData, activeKey } = state();
    const keys = Object.keys(tabData);
    if (!keys.length) throw new Error(noFileMessage());
    let key = activeKey;
    if (typeof tab === 'string' && tab) {
      key =
        keys.find((k) => k === tab) ??
        keys.find((k) => tabData[k].fileInfo.name === tab) ??
        keys.find(
          (k) => tabData[k].fileInfo.name.toLowerCase() === tab.toLowerCase()
        ) ??
        '';
      if (!key)
        throw new Error(`No open file matches "${tab}". Use ice_list_files.`);
    }
    return { key, data: tabData[key] };
  };

  /** 탐색기의 디스크 이미지 (키나 파일 이름, 하나뿐이면 생략 가능) */
  /** 이름이나 키가 이 이미지를 가리키는지 (이름은 대소문자 무시) */
  const matches = (image: DiskImage, name: string) =>
    image.key === name || image.file.name.toLowerCase() === name.toLowerCase();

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
          : 'No partition with a supported filesystem (FAT12/16/32, NTFS).'
      );
    if (!part.fs)
      throw new Error(
        `Partition ${part.index} has an unsupported filesystem (${part.kind || part.type || 'unknown'}).`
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
    for (const name of path.split('/').filter(Boolean)) {
      const list = await state().disk.listFolder({
        imageKey: image.key,
        partition,
        path: dir,
      });
      // 정확히 같은 이름을 먼저 (NTFS는 대소문자만 다른 이름이 함께 있을 수 있음)
      const lower = name.toLowerCase();
      const found =
        list?.find((e) => e.name === name) ??
        list?.find((e) => e.name.toLowerCase() === lower);
      if (!found) return undefined;
      entry = found;
      dir = found.path;
    }
    return entry;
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
        ...(i.info && {
          format: i.info.format,
          diskSize: i.info.size,
          partitionTable: i.info.table,
          partitions: i.info.partitions.map((p) => ({
            index: p.index,
            name: state().partitionName(p),
            filesystem: p.fs || null,
            ...(p.kind && { unsupportedFilesystem: p.kind }),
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
      description: `Read bytes of an open file as a hex dump (offset, hex bytes, ASCII). Up to ${MAX_HEX_BYTES} bytes per call.`,
      inputSchema: {
        type: 'object',
        properties: {
          tab: tabArg,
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
        const { data } = resolveTab(args.tab);
        const offset = num(args.offset, 0, 0, Number.MAX_SAFE_INTEGER);
        if (offset >= data.file.size)
          throw new Error(`Offset is beyond the file size (${data.file.size})`);
        const length = num(args.length, 256, 1, MAX_HEX_BYTES);
        return hexDump(await readBytes(data.file, offset, length), offset);
      },
    },
    {
      name: 'ice_search',
      description: `Search the whole open file for a text or hex pattern with the ICE engine and return matching offsets with surrounding bytes. Works on large files. Finds at most ${ENGINE_MAX_MATCHES} matches.`,
      inputSchema: {
        type: 'object',
        properties: {
          tab: tabArg,
          pattern: {
            type: 'string',
            description: 'Text such as "Exif", or hex such as "4D 5A 90 00"',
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
        const encoding = args.encoding === 'hex' ? 'hex' : 'text';
        const pattern = patternBytes(String(args.pattern ?? ''), encoding);
        if (!pattern.length) throw new Error('Pattern is empty');
        const maxResults = num(args.maxResults, 50, 1, 1000);
        const result =
          encoding === 'hex'
            ? await analysisManager.execute('SEARCH_HEX', {
                file: data.file,
                pattern,
              })
            : await analysisManager.execute('SEARCH_ASCII', {
                file: data.file,
                pattern,
                ignoreCase: Boolean(args.ignoreCase),
              });
        const offsets = (result.data?.indices ?? []).map((m) => m.index);
        const shown = offsets.slice(0, maxResults);
        return json({
          pattern: args.pattern,
          encoding,
          totalMatches: offsets.length,
          // 엔진은 최대 1000개까지만 찾음
          ...(offsets.length >= ENGINE_MAX_MATCHES && {
            note: `Search stops at ${ENGINE_MAX_MATCHES} matches; there may be more.`,
          }),
          matches: await Promise.all(
            shown.slice(0, 10).map(async (offset) => {
              const from = Math.max(0, offset - 8);
              return {
                offset,
                offsetHex: '0x' + offset.toString(16).toUpperCase(),
                context: hexDump(
                  await readBytes(data.file, from, pattern.length + 16),
                  from
                ),
              };
            })
          ),
          moreOffsets: shown.slice(10),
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
          file: fileInfo,
          // 디스크 이미지 안에서 꺼낸 파일: 이미지 안 위치와 파일시스템의 시각
          fromDiskImage: diskSource
            ? {
                image: diskSource.imageName,
                partition: state().partitionName(diskSource.partitionInfo),
                ...entryJson(diskSource.entry),
              }
            : null,
          // 탐색기에 추가된 디스크 이미지: 형식, 파티션, E01 취득 정보
          diskImage: image?.info
            ? {
                format: image.info.format,
                diskSize: image.info.size,
                partitionTable: image.info.table,
                partitions: image.info.partitions,
                acquisition: Object.fromEntries(
                  ewfDetails(image.info.info).map(({ key, value }) => [
                    key,
                    typeof value === 'number'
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
                  ? `(base64 image, ${exifInfo.thumbnail.length} chars, omitted)`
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
                basic: peData.basic,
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
          // PE 엔진은 설정에서 켜야 동작 (기본값 꺼짐)
          throw new Error(
            isPeFile(
              data.fileInfo.mimeType ?? '',
              data.fileInfo.extension ?? ''
            )
              ? 'PE analysis is turned off in ICE. Ask the user to enable the PE engine in ICE settings and open the file again.'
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
        const pe = data.peData as unknown as Record<string, unknown>;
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
        const found = extractStrings(
          await readBytes(data.file, offset, length),
          offset,
          num(args.minLength, 6, 3, 64),
          num(args.limit, 300, 1, 2000)
        );
        return (
          found
            .map(
              (s) => `${hexOffset(s.offset)} ${s.encoding.padEnd(7)} ${s.value}`
            )
            .join('\n') || '(no strings found)'
        );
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
        const { data } = resolveTab(args.tab);
        const hashType = (
          ['md5', 'sha1', 'sha256', 'sha512'].includes(String(args.algorithm))
            ? args.algorithm
            : 'sha256'
        ) as HashType;
        const result = await hashManager.execute('PROCESS_HASH', {
          file: data.file,
          hashType,
        });
        return json({ algorithm: hashType, hash: result.data.hash });
      },
    },
    {
      name: 'ice_disk_list',
      description: `Browse disk images (raw/dd/img or E01) in ICE's explorer, like FTK Imager's evidence tree. Without "image" (or with an image but no "path"), lists the images with their partitions and filesystems. With "path", lists that folder of a partition: name, size, timestamps, MFT record, and deleted files (FAT deleted entries, NTFS records no longer in use; NTFS orphans are under "/$OrphanFiles"). At most ${MAX_DISK_ENTRIES} entries per call.`,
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
          deleted: entries.filter((e) => e.deleted).length,
          ...(start + page.length < entries.length && {
            next: `Call again with start=${start + page.length} for more.`,
          }),
          entries: page.map(entryJson),
        });
      },
    },
    {
      name: 'ice_disk_add',
      description:
        "Add an open file that is a disk image (raw/dd/img with MBR/GPT/FAT/NTFS, or E01) to ICE's explorer so ice_disk_list and ice_disk_open can browse it. Waits until the image is open. For a split E01, other open tabs of the same image (E02, E03…) are included.",
      inputSchema: { type: 'object', properties: { tab: tabArg } },
      annotations: { readOnlyHint: false, consequentialHint: false },
      async execute(args) {
        const { data } = resolveTab(args.tab);
        if (!(await looksLikeDiskImage(data.file)))
          throw new Error(
            `${data.fileInfo.name} does not look like a disk image (no partition table, FAT/NTFS boot sector or E01 header).`
          );
        const key = state().disk.addImage(data.file);
        for (let waited = 0; waited < DISK_OPEN_WAIT_MS; waited += 250) {
          const image = state().disk.images.find((i) => i.key === key);
          if (!image && waited > 0)
            throw new Error(
              `ICE could not open ${data.fileInfo.name}: either no partition table or supported filesystem (FAT12/16/32, NTFS) was found, or the disk engine failed to load (ICE shows the reason to the user).`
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
      description: `Open a file from inside a disk image as a new ICE tab (or switch to it if it is already open), so ice_read_hex, ice_search, ice_strings, ice_hash and ice_get_metadata can analyze it. Deleted files can be opened too; their content is recovered from where it was stored and may be partly overwritten. Files inside E01 images and NTFS-compressed files are limited to ${DISK_OPEN_LIMIT / 1024 / 1024 / 1024} GB.`,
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
        return json({
          tab,
          name: entry.name,
          size: entry.size,
          ...(entry.deleted && {
            deleted: true,
            note: 'Recovered from a deleted entry; the content may be partly overwritten.',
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
        const { activeKey, setActiveKey } = state();
        if (key !== activeKey) {
          setActiveKey(key);
          // 탭이 바뀌어 헥스 뷰어가 다시 그려진 뒤 이동
          await new Promise((r) => setTimeout(r, 100));
        }
        state().scrollTo(offset, length);
        return `Showing ${data.fileInfo.name} at offset ${offset} (0x${offset.toString(16).toUpperCase()}), ${length} byte(s) highlighted.`;
      },
    },
  ];
}

/** 메인 화면에 붙여 WebMCP 도구를 등록 (화면에는 아무것도 그리지 않음) */
export default function WebMcpTools() {
  const { tabData, activeKey, setActiveKey, tabOrder } = useTab();
  const { analysisManager, hashManager } = useWorker();
  const { hexViewerRef } = useRefs();
  const { isAnalysisProcessing } = useProcess();
  const disk = useDisk();
  const partitionName = usePartitionName();

  const stateRef = useRef<AppState | null>(null);
  // 도구는 한 번만 등록하고, 실행할 때마다 최신 상태를 읽음
  useEffect(() => {
    stateRef.current = {
      tabData,
      activeKey,
      tabOrder,
      setActiveKey,
      analysisManager,
      hashManager,
      isAnalyzing: isAnalysisProcessing,
      scrollTo: (offset, length) =>
        hexViewerRef.current?.scrollToIndex(offset, length),
      disk,
      partitionName,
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
