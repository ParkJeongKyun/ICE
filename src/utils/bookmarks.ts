import { samePlaces, type ImagePlace } from '@/utils/places';
import type { DiskImage } from '@/contexts/DiskContext/DiskContext';
import type { TabData } from '@/types';
import type {
  DiskEntry,
  DiskPartition,
} from '@/types/worker/analysis.worker.types';
import {
  entryTimes,
  isoEntryTime,
  mftNumber,
  TIME_KEYS,
  type EntryTimes,
  type TimeKey,
} from '@/utils/diskImage';
import { byteToHex } from '@/utils/encoding';
import { readBytes } from '@/utils/webMcp';

/** 보고서에 바이트를 보여 주는 최대 길이 */
export const PREVIEW_BYTES = 256;
/** 메모의 최대 길이 (입력, 불러오기 모두) */
export const MAX_NOTE = 20_000;
/** 이보다 큰 파일은 해시를 자동으로 계산하지 않음 (단추로 계산) */
export const AUTO_HASH_BYTES = 256 * 1024 * 1024;

/**
 * 북마크 하나 (그대로 JSON으로 저장)
 * 시각은 문자열: UTC면 Z를 붙이고, 시간대가 없는 시각(FAT)은 Z 없이, 날짜만 있으면(FAT 접근 시각) 날짜만
 * (다른 시간대의 PC에서 불러와도 바뀌지 않게)
 */
export interface Bookmark {
  id: string;
  note: string;
  added: string;
  file: { name: string; size: number; type?: string };
  times: Partial<Record<TimeKey, string>>;
  /** 디스크 이미지 안의 파일이면 그 위치 */
  disk?: {
    image: string;
    /** 디스크 크기: 이름이 같은 다른 이미지와 구별 */
    imageSize?: number;
    /** 다른 이미지 안에서 펼친 이미지면 그 바깥 자리들 (맨 바깥부터) */
    within?: ImagePlace[];
    partition: ImagePlace['partition'];
    path: string;
    mft?: number;
    deleted?: boolean;
    truncated?: boolean;
    overwritten?: boolean;
    assumed?: boolean;
    doubt?: DiskEntry['doubt'];
    suspect?: DiskEntry['suspect'];
    encrypted?: boolean;
    mismatch?: boolean;
    /** 유닉스 계열: 권한과 소유자 */
    owner?: string;
  };
  /** 헥스 뷰어에서 고른 범위 (bytes: 앞부분을 16진수로) */
  range?: { offset: number; length: number; bytes: string };
  /** imported: 불러온 북마크 파일에 적힌 값 (ICE가 다시 확인하지 않음) */
  hashes?: { md5: string; sha256: string; imported?: boolean };
  /** 다시 확인했더니 북마크할 때와 내용이 달랐음 */
  changed?: boolean;
}

const toHex = (bytes: Uint8Array) =>
  [...bytes.subarray(0, PREVIEW_BYTES)].map(byteToHex).join('');

/** 디스크 이미지 안의 항목(또는 직접 연 파일)의 시각을 북마크에 적는 모양으로 */
function timesOf(item: EntryTimes, local?: boolean): Bookmark['times'] {
  const times: Bookmark['times'] = {};
  for (const { key, ms } of entryTimes(item)) {
    times[key] = isoEntryTime(key, ms, local);
  }
  return times;
}

/** 열린 탭을 북마크로 (range: 고른 범위와 그 앞부분) */
export function createBookmark(
  tab: TabData[string],
  range?: { offset: number; length: number; bytes: Uint8Array },
  imageSize?: number,
  within: ImagePlace[] = []
): Bookmark {
  const { file, fileInfo, diskSource } = tab;
  return {
    id: crypto.randomUUID(),
    note: '',
    added: new Date().toISOString(),
    file: { name: file.name, size: file.size, type: fileInfo.mimeType },
    times: diskSource
      ? timesOf(diskSource.entry, diskSource.entry.local)
      : timesOf({ modified: fileInfo.lastModified }),
    disk: diskSource && {
      image: diskSource.imageName,
      imageSize,
      ...(within.length && { within }),
      partition: {
        index: diskSource.partition,
        fs: diskSource.partitionInfo.fs,
        label: diskSource.partitionInfo.label,
        unlocked: diskSource.partitionInfo.unlocked,
      },
      path: diskSource.entry.path,
      mft: mftNumber(diskSource.entry),
      deleted: diskSource.entry.deleted,
      truncated: diskSource.entry.truncated,
      overwritten: diskSource.entry.overwritten,
      assumed: diskSource.entry.assumed,
      doubt: diskSource.entry.doubt,
      suspect: diskSource.entry.suspect,
      encrypted: diskSource.entry.encrypted,
      mismatch: diskSource.entry.mismatch,
      owner: diskSource.entry.owner,
    },
    range: range && {
      offset: range.offset,
      length: range.length,
      bytes: toHex(range.bytes),
    },
  };
}

/** 이번에 만든 북마크가 가리키는 탭과 이미지 (저장하지 않음, 이름이 같은 다른 파일과 섞이지 않게) */
export interface BookmarkLink {
  tabKey: string;
  imageKey?: string;
}

/**
 * 북마크한 파일이 든 디스크 이미지로 볼 수 있는 것들
 * 이번에 만든 북마크는 그 이미지가 탐색기에 있는 동안 그것만, 아니면 이름과 디스크 크기가 같은 것
 * (탐색기에서 뺐다가 같은 파일을 다시 열면 다른 키가 되므로)
 */
export function findBookmarkImages(
  b: Bookmark,
  images: DiskImage[],
  link?: BookmarkLink,
  outerPlaces: (imageKey: string) => ImagePlace[] = () => []
) {
  const linked = images.filter((i) => i.key === link?.imageKey);
  return linked.length || !b.disk
    ? linked
    : images.filter(
        (i) =>
          i.file.name === b.disk!.image &&
          !!i.info &&
          (!b.disk!.imageSize || i.info.size === b.disk!.imageSize) &&
          // 이름이 같은 ZIP이 여러 곳에 있으면 적힌 자리의 것만
          (!b.disk!.within || samePlaces(b.disk!.within, outerPlaces(i.key)))
      );
}

const sameTimes = (a: Bookmark['times'], b: Bookmark['times']) =>
  TIME_KEYS.every((key) => a[key] === b[key]);

/** 디스크 이미지 안의 이 항목이 북마크한 파일인지 */
export const isBookmarkEntry = (b: Bookmark, entry: DiskEntry) =>
  entry.path === b.disk?.path &&
  entry.size === b.file.size &&
  mftNumber(entry) === b.disk.mft &&
  sameTimes(b.times, timesOf(entry, entry.local));

/**
 * 북마크한 파일이 열린 탭
 * 이번에 만든 북마크는 그 탭으로, 탭을 닫았거나 불러온 북마크는 이미지·위치·크기·시각이 모두 같은 탭으로
 * 맞는 탭이 둘 이상이면 어느 것인지 알 수 없으므로 없는 것으로 (다른 파일을 증거로 보여 주지 않게)
 */
export function findBookmarkTab(
  b: Bookmark,
  tabs: TabData,
  images: DiskImage[],
  link?: BookmarkLink,
  outerPlaces?: (imageKey: string) => ImagePlace[]
): string | undefined {
  if (link && tabs[link.tabKey]) return link.tabKey;
  const inImages = findBookmarkImages(b, images, link, outerPlaces);
  const found = Object.keys(tabs).filter((key) => {
    const { file, fileInfo, diskSource } = tabs[key];
    if (file.name !== b.file.name || file.size !== b.file.size) return false;
    if (!b.disk || !diskSource)
      return (
        !b.disk &&
        !diskSource &&
        sameTimes(b.times, timesOf({ modified: fileInfo.lastModified }))
      );
    return (
      inImages.some((i) => i.key === diskSource.imageKey) &&
      diskSource.partition === b.disk.partition.index &&
      isBookmarkEntry(b, diskSource.entry)
    );
  });
  return found.length === 1 ? found[0] : undefined;
}

/** 탐색기에 남아 있는 이 파일이 북마크한 파일인지 (이미지 안의 파일은 빼고) */
export const isBookmarkFile = (b: Bookmark, file: File) =>
  !b.disk &&
  file.name === b.file.name &&
  file.size === b.file.size &&
  sameTimes(b.times, timesOf({ modified: file.lastModified }));

/** 고른 범위의 바이트가 북마크할 때와 같은지 (파일을 읽지 못하면 예외) */
export async function sameBytes(b: Bookmark, file: File) {
  if (!b.range) return true;
  const now = await readBytes(file, b.range.offset, b.range.bytes.length / 2);
  return toHex(now) === b.range.bytes.toUpperCase();
}

const FORMAT = 'ice-bookmarks';

/** 보고서 머리에 적는 사건 정보 */
export interface CaseInfo {
  name: string;
  author: string;
  /** 사건 메모: 파일 하나에 매이지 않는 기록 */
  memo: string;
}

/** 불러온 메모를 지금 메모 뒤에 붙임 (어느 쪽도 말없이 버리지 않게, 줄째로 이미 들어 있을 때만 그대로) */
export const mergeMemo = (now: string, loaded: string) => {
  if (!loaded.trim() || `\n${now}\n`.includes(`\n${loaded}\n`)) return now;
  return now.trim() ? `${now.trimEnd()}\n\n${loaded}` : loaded;
};

export const serializeBookmarks = (bookmarks: Bookmark[], info: CaseInfo) =>
  JSON.stringify(
    { format: FORMAT, version: 1, case: info, bookmarks },
    null,
    2
  );

/**
 * 저장한 북마크 파일을 읽음 (사람이 고쳤거나 다른 파일일 수 있으므로 모양을 확인하고 아는 값만 받음)
 * 북마크 파일이 아니면 예외, 모양이 틀린 항목은 빼고 그 수를 알림
 */
export function parseBookmarks(json: string): {
  bookmarks: Bookmark[];
  skipped: number;
  info: CaseInfo;
} {
  const data = JSON.parse(json);
  if (
    data?.format !== FORMAT ||
    data.version !== 1 ||
    !Array.isArray(data.bookmarks)
  )
    throw new Error('not a bookmark file');
  // 파일은 누구나 고칠 수 있으므로, 적힌 해시를 ICE가 계산한 것처럼 보이지 않게 표시
  const bookmarks = data.bookmarks
    .flatMap((b: unknown) => parseOne(b) ?? [])
    .map((b: Bookmark) =>
      b.hashes ? { ...b, hashes: { ...b.hashes, imported: true } } : b
    );
  const info = object(data.case);
  return {
    bookmarks,
    skipped: data.bookmarks.length - bookmarks.length,
    info: {
      name: text(info.name) ?? '',
      author: text(info.author) ?? '',
      memo: lines(text(info.memo, Infinity)),
    },
  };
}

type Raw = Record<string, unknown>;
const object = (v: unknown): Raw =>
  v && typeof v === 'object' && !Array.isArray(v) ? (v as Raw) : {};
const text = (v: unknown, max = 4096) =>
  typeof v === 'string' ? v.slice(0, max) : undefined;
/** 줄바꿈을 입력칸과 같은 모양으로 (보고서에서 \r이 제어 문자로 드러나지 않게) */
const lines = (s = '') => s.replace(/\r\n?/g, '\n');
const count = (v: unknown) =>
  Number.isSafeInteger(v) && (v as number) >= 0 ? (v as number) : undefined;
const matching = (v: unknown, pattern: RegExp) =>
  typeof v === 'string' && pattern.test(v) ? v : undefined;
// 연도는 부호가 붙은 여섯 자리일 수 있음 (Date.toISOString), 13월처럼 없는 날짜는 안 됨
const time = (v: unknown) => {
  const iso = matching(
    v,
    /^([+-]\d{2})?\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d{1,3}Z|Z)?)?$/
  );
  return iso && !Number.isNaN(Date.parse(iso)) ? iso : undefined;
};

const parsePartition = (p: Raw, index: number): ImagePlace['partition'] => ({
  index,
  fs: text(p.fs, 20) ?? '',
  label: text(p.label, 200),
  unlocked: (['password', 'recovery', 'clear'] as const).find(
    (by) => by === p.unlocked
  ),
});

/** 바깥 자리들 (없으면 undefined, 모양이 이상하면 null) */
function parseWithin(v: unknown): ImagePlace[] | undefined | null {
  if (v === undefined) return undefined;
  if (!Array.isArray(v) || v.length > 100) return null;
  const out: ImagePlace[] = [];
  for (const item of v) {
    const place = object(item);
    const partition = object(place.partition);
    const image = text(place.image);
    const path = text(place.path, 40_000);
    const index = count(partition.index);
    if (!image || !path || index === undefined) return null;
    out.push({
      image,
      imageSize: count(place.imageSize),
      partition: parsePartition(partition, index),
      path,
    });
  }
  return out;
}

/** 틀린 값이 있는 항목은 통째로 뺌 (증거의 일부만 말없이 사라지지 않게) */
function parseOne(value: unknown): Bookmark | null {
  const b = object(value);
  const file = object(b.file);
  const id = matching(b.id, /^[\w-]{1,64}$/);
  const added = time(b.added);
  const name = text(file.name);
  const size = count(file.size);
  if (!id || !added || !name || size === undefined) return null;

  const times: Bookmark['times'] = {};
  for (const key of TIME_KEYS) {
    const value = object(b.times)[key];
    const at = time(value);
    if (value !== undefined && !at) return null;
    if (at) times[key] = at;
  }
  const out: Bookmark = {
    id,
    note: lines(text(b.note, MAX_NOTE)),
    added,
    file: { name, size, type: text(file.type, 200) },
    times,
  };

  if (b.disk) {
    const disk = object(b.disk);
    const partition = object(disk.partition);
    const image = text(disk.image);
    const path = text(disk.path, 40_000);
    const index = count(partition.index);
    if (!image || !path || index === undefined) return null;
    const within = parseWithin(disk.within);
    // 바깥 자리가 이상하면 어디의 것인지 잘못 적힐 수 있으므로 읽지 못한 것으로
    if (within === null) return null;
    out.disk = {
      image,
      imageSize: count(disk.imageSize),
      ...(within?.length && { within }),
      path,
      partition: parsePartition(partition, index),
      mft: count(disk.mft),
      deleted: disk.deleted === true || undefined,
      truncated: disk.truncated === true || undefined,
      overwritten: disk.overwritten === true || undefined,
      assumed: disk.assumed === true || undefined,
      doubt:
        disk.doubt === 'shared' ||
        disk.doubt === 'unknown' ||
        disk.doubt === 'cloud' ||
        disk.doubt === 'unproven' ||
        disk.doubt === 'mixed'
          ? disk.doubt
          : undefined,
      suspect:
        disk.suspect === 'crc' || disk.suspect === 'header'
          ? disk.suspect
          : undefined,
      encrypted: disk.encrypted === true || undefined,
      mismatch: disk.mismatch === true || undefined,
      owner: text(disk.owner, 100),
    };
  }
  if (b.range) {
    const range = object(b.range);
    const offset = count(range.offset);
    const length = count(range.length);
    const bytes = matching(range.bytes, /^([0-9a-f]{2})*$/i);
    if (
      offset === undefined ||
      !length ||
      offset + length > size ||
      bytes?.length !== 2 * Math.min(length, PREVIEW_BYTES)
    )
      return null;
    out.range = { offset, length, bytes };
  }
  if (b.changed === true) out.changed = true;
  if (!b.hashes) return out;
  const hashes = object(b.hashes);
  const md5 = matching(hashes.md5, /^[0-9a-f]{32}$/i);
  const sha256 = matching(hashes.sha256, /^[0-9a-f]{64}$/i);
  if (!md5 || !sha256) return null;
  out.hashes = {
    md5,
    sha256,
    ...(hashes.imported === true && { imported: true }),
  };
  return out;
}

/** 두 북마크의 내용이 같은지 볼 때 쓰는 문자열 (저장했다 불러온 모양으로 맞춰 값의 순서에 상관없게) */
export const bookmarkKey = (b: Bookmark) => {
  const same = parseOne(JSON.parse(JSON.stringify(b)));
  delete same?.hashes?.imported; // 어디서 온 값인지, 확인한 결과는 내용이 아님
  delete same?.changed;
  return JSON.stringify(same);
};
