import type { IceConfig } from '@/contexts/ConfigContext/ConfigContext';
import { getUtcWallDate, getZonedDate } from '@/utils/formatters';
import type { WorkerManager } from '@/utils/WorkerManager';
import type {
  DiskEntry,
  DiskImageInfo,
} from '@/types/worker/analysis.worker.types';
import { shownName } from '@/utils/shownName';

/** 위치로 열 수 없는 파일(압축 등)을 읽을 때 한 번에 읽는 크기와 가장 큰 파일 */
const READ_CHUNK = 8 * 1024 * 1024;
export const DISK_OPEN_LIMIT = 1024 * 1024 * 1024;
/** 0 구간(sparse)을 채울 조각의 처음 크기 (같은 Blob을 되풀이해 넣으므로 메모리는 이만큼만) */
const ZERO_CHUNK = 1024 * 1024;

/** E01(EnCase) 파일 맨 앞 8바이트 */
const EWF_MAGIC = [0x45, 0x56, 0x46, 0x09, 0x0d, 0x0a, 0xff, 0x00];

/** 나뉜 E01 이미지의 한 조각 이름인지 (image.E01, image.E02 … image.EZZ) */
const EWF_SEGMENT = /\.E[0-9A-Z]{2}$/i;

/** 나뉜 E01 조각 이름인지 (.E01 … .EZZ) */
export const isEwfSegmentName = (name: string) => EWF_SEGMENT.test(name);

/** 같은 E01 이미지의 조각들인지 (확장자만 다름) */
export const sameEwfImage = (a: string, b: string) =>
  EWF_SEGMENT.test(a) &&
  EWF_SEGMENT.test(b) &&
  a.replace(EWF_SEGMENT, '').toLowerCase() ===
    b.replace(EWF_SEGMENT, '').toLowerCase();

/** 함께 고른 파일들을 여는 단위로: 나뉜 E01의 조각은 이름순으로 모으고, 나머지는 하나씩 */
export function groupFiles(files: File[]): File[][] {
  const groups: File[][] = [];
  for (const file of files) {
    const name = file.name.toLowerCase();
    // 이름이 겹치는 조각은 다른 폴더의 다른 이미지
    const group = groups.find(
      (g) =>
        sameEwfImage(g[0].name, file.name) &&
        g.every((f) => f.name.toLowerCase() !== name)
    );
    if (group) group.push(file);
    else groups.push([file]);
  }
  for (const g of groups) g.sort((a, b) => a.name.localeCompare(b.name));
  return groups;
}

/** ZIP인지 ('PK' 다음이 파일 헤더이거나 빈 ZIP), 오피스 문서·APK·JAR도 ZIP임 */
export async function isZip(file: Blob): Promise<boolean> {
  const b = new Uint8Array(await file.slice(0, 4).arrayBuffer());
  return (
    b[0] === 0x50 &&
    b[1] === 0x4b &&
    ((b[2] === 3 && b[3] === 4) || (b[2] === 5 && b[3] === 6))
  );
}

/**
 * 디스크 이미지처럼 보이는지 (앞 2KB와, UFS·CD의 머리가 있는 곳만 봄)
 * - E01: 맨 앞에 "EVF" 표시 (나뉜 파일 E02… 도)
 * - GPT: 512번 위치에 "EFI PART"
 * - 볼륨 이미지: NTFS·exFAT·FAT·BitLocker 부트 섹터, LUKS 머리, ext·HFS+·APFS·UFS·CD의 표시
 * - 맥 파티션 표: 512번 위치에 "PM"
 * - MBR: 510번 위치 55AA + 파티션 항목 4개가 모두 형식에 맞고 하나 이상 채워짐
 */
export async function looksLikeDiskImage(file: File): Promise<boolean> {
  const at = async (from: number, length: number) =>
    new Uint8Array(await file.slice(from, from + length).arrayBuffer());
  const b = await at(0, 2048);
  if (EWF_MAGIC.every((v, i) => b[i] === v)) return true;
  if (file.size < 64 * 1024) return false;
  const text = (from: number, to: number) =>
    String.fromCharCode(...b.subarray(from, to));

  if (text(512, 520) === 'EFI PART' || text(0, 6) === 'LUKS\xba\xbe')
    return true;
  if (
    text(32, 36) === 'NXSB' ||
    ['H+\0\x04', 'HX\0\x05'].includes(text(1024, 1028))
  )
    return true;
  if (text(0, 2) === 'ER' && text(512, 514) === 'PM') return true;
  // ext: 표시가 두 바이트뿐이라 블록 크기와 판 번호도 말이 되는지
  if (b[1080] === 0x53 && b[1081] === 0xef && b[1048] <= 6 && b[1100] <= 1)
    return true;
  if (String.fromCharCode(...(await at(32769, 5))) === 'CD001') return true;
  for (const [from, magic] of [
    [8192, '\x54\x19\x01\0'],
    [65536, '\x19\x01\x54\x19'],
  ] as const)
    if (String.fromCharCode(...(await at(from + 1372, 4))) === magic)
      return true;
  if (b[510] !== 0x55 || b[511] !== 0xaa) return false;
  if (['NTFS    ', 'EXFAT   ', '-FVE-FS-'].includes(text(3, 11))) return true;
  if (text(82, 87) === 'FAT32' || ['FAT12', 'FAT16'].includes(text(54, 59)))
    return true;

  let used = 0;
  for (let i = 0; i < 4; i++) {
    const at = 446 + i * 16;
    const status = b[at];
    const type = b[at + 4];
    const sectors =
      b[at + 12] | (b[at + 13] << 8) | (b[at + 14] << 16) | (b[at + 15] << 24);
    if (status !== 0x00 && status !== 0x80) return false;
    if (type !== 0 && sectors !== 0) used++;
  }
  return used > 0;
}

/** E01 취득 정보 중 보여 줄 것 (workers/disk/ewf가 주는 이름 → 번역 키), 이 순서로 */
const EWF_FIELDS: [string, string][] = [
  ['Case Number', 'caseNumber'],
  ['Evidence number', 'evidenceNumber'],
  ['Examiner name', 'examiner'],
  ['Unique description', 'description'],
  ['Acquisition date and time', 'acquired'],
  ['Model', 'model'],
  ['Serial Number', 'serial'],
  ['Notes', 'notes'],
  ['read_errors', 'readErrors'],
  ['MD5', 'md5'],
  ['SHA1', 'sha1'],
];

/**
 * E01 취득 정보를 보여 줄 줄로 (번역 키, 값)
 * 취득 시각은 유닉스 초로 오면 밀리초 숫자로 바꿔 화면이 날짜 형식으로 보이게 하고,
 * FTK Imager처럼 "2018 4 6 12 50 44"로 적은 것은 시간대가 없으므로 자릿수만 맞춤
 */
export function ewfDetails(
  info: Record<string, string> | null | undefined
): { key: string; value: string | number }[] {
  if (!info) return [];
  return EWF_FIELDS.filter(([name]) => info[name]).map(([name, key]) => {
    const value = info[name];
    if (key !== 'acquired') return { key, value };
    if (/^\d{9,}$/.test(value)) return { key, value: Number(value) * 1000 };
    const parts = /^\d{4}( \d{1,2}){5}$/.test(value) && value.split(' ');
    if (!parts) return { key, value };
    const [y, mo, d, h, mi, s] = parts.map((n) => n.padStart(2, '0'));
    return { key, value: `${y}-${mo}-${d} ${h}:${mi}:${s}` };
  });
}

/** E01 무결성 검증 상태 (취득할 때 기록한 해시와 지금 디스크 전체의 해시 비교) */
export type DiskVerification =
  | { status: 'running'; percent: number }
  // 디스크를 끝까지 읽지 못함 (불일치와 구별)
  | { status: 'failed' }
  | {
      status: 'match' | 'mismatch' | 'noHash';
      md5: string;
      sha1: string;
      /** 비교한 해시 이름 (E01에 기록된 것만) */
      compared: string[];
      /** 손상되어 0으로 채운 조각까지 넣어 계산한 해시 */
      damaged?: boolean;
    };

/** 취득할 때의 해시가 E01에 적혀 있는지 (없으면 비교할 것이 없음) */
export const hasStoredHash = (
  info: Record<string, string> | null | undefined
) => !!(info?.MD5 || info?.SHA1);

/** 기록된 해시가 하나라도 다르면 불일치, 기록된 것이 없으면 noHash */
export function compareEwfHashes(
  info: Record<string, string> | null | undefined,
  now: { md5: string; sha1: string },
  damaged?: boolean
): DiskVerification {
  const stored = [
    { name: 'MD5', then: info?.MD5, now: now.md5 },
    { name: 'SHA1', then: info?.SHA1, now: now.sha1 },
  ].filter((h) => h.then);
  const same = stored.every((h) => h.then!.toLowerCase() === h.now);
  return {
    status: !stored.length ? 'noHash' : same ? 'match' : 'mismatch',
    ...now,
    compared: stored.map((h) => h.name),
    ...(damaged && { damaged }),
  };
}

/**
 * 화면에 보일 디스크 이미지의 시각 (항목 시각, E01 취득 시각)
 * NTFS는 고른 시간대로 바꿔 UTC와의 차이를 붙이고,
 * FAT은 시간대가 없으므로 적힌 그대로 (엔진이 벽시계 시각을 UTC 자리에 담아 넘김)
 */
export const entryDate = (
  ms: number,
  ui: Pick<IceConfig['ui'], 'dateFormat' | 'timeZone'>,
  local?: boolean
) =>
  local
    ? getUtcWallDate(ms, ui.dateFormat)
    : getZonedDate(ms, ui.dateFormat, ui.timeZone);

/** 이름 속성($FILE_NAME)의 시각들 (엔진이 주는 순서) */
const NAME_TIME_KEYS = [
  'nameCreated',
  'nameModified',
  'nameChanged',
  'nameAccessed',
] as const;

/** 항목의 시각 이름 (번역 키이자 북마크의 이름), 화면에 보이는 순서 */
export const TIME_KEYS = [
  'modified',
  'created',
  'changed',
  'accessed',
  'removed',
  ...NAME_TIME_KEYS,
] as const;
export type TimeKey = (typeof TIME_KEYS)[number];
export type EntryTimes = Pick<
  DiskEntry,
  'modified' | 'created' | 'changed' | 'accessed' | 'removed' | 'nameTimes'
>;

/** 기록된 시각만 화면 순서대로 */
export const entryTimes = (entry: EntryTimes) =>
  TIME_KEYS.flatMap((key) => {
    const at = (NAME_TIME_KEYS as readonly string[]).indexOf(key);
    const ms =
      at < 0
        ? entry[key as Exclude<TimeKey, (typeof NAME_TIME_KEYS)[number]>]
        : entry.nameTimes?.[at] || undefined;
    return ms === undefined ? [] : [{ key, ms }];
  });

/**
 * 만든 시각이 이름 속성에 적힌 것보다 이른지
 * 이름 속성의 시각은 보통의 프로그램이 바꾸지 못하므로 시각을 옛날로 되돌리면 이렇게 됨
 * (설치·압축 풀기·복사로 원래 시각을 옮겨 적어도 똑같으므로 조작의 증거는 아님:
 *  NIST Windows 7 이미지에서 Windows·Program Files는 77~91%, 사용자 폴더는 2%가 이랬음)
 */
export const createdBeforeName = (entry: EntryTimes) =>
  !!entry.created &&
  !!entry.nameTimes?.[0] &&
  entry.created < entry.nameTimes[0];

/** FAT은 접근 '날짜'만 기록하므로 00:00:00은 시각이 아님 (기록되지 않은 시각을 만들어 내지 않게) */
export const isDateOnly = (key: TimeKey, ms: number, local?: boolean) =>
  key === 'accessed' && !!local && ms % 86_400_000 === 0;

/** 화면에 보일 접근 시각 (FAT은 날짜만) */
export const accessedDate = (
  ms: number,
  ui: Pick<IceConfig['ui'], 'dateFormat' | 'timeZone'>,
  local?: boolean
) => {
  const shown = entryDate(ms, ui, local);
  return isDateOnly('accessed', ms, local)
    ? shown.slice(0, shown.lastIndexOf(' '))
    : shown;
};

/**
 * 시각을 문자열로 (에이전트에게 넘길 때, 북마크로 저장할 때)
 * NTFS는 UTC(Z), FAT은 시간대 없는 벽시계 시각 그대로 (Z 없이)
 */
export const isoTime = (ms: number, local?: boolean) => {
  const iso = new Date(ms).toISOString();
  return local ? iso.replace(/\.\d+Z$/, '') : iso;
};

/** 시각 하나를 문자열로 (FAT 접근 시각은 날짜만 기록되므로 날짜만) */
export const isoEntryTime = (key: TimeKey, ms: number, local?: boolean) => {
  const iso = isoTime(ms, local);
  return isDateOnly(key, ms, local) ? iso.slice(0, 10) : iso;
};

// 파일이 들어가지 않는 파티션 (예약 영역, 부팅 코드, 스왑): 읽지 못해도 빠지는 파일이 없음
const NO_FILES = [
  'E3C9E316-0B5C-4DB8-817D-F92DF00215AE',
  '21686148-6449-6E6F-744E-656564454649',
  '0657FD6D-A4AB-43C4-84E5-0933C84B4F4F',
  '0X82',
];

/** 파일시스템을 읽지 못해 전체 찾기에서 빠지는 파티션 (암호화됨, 지원하지 않음) */
export const unsearchedPartitions = (info: Pick<DiskImageInfo, 'partitions'>) =>
  info.partitions.filter(
    (p) => !p.fs && !NO_FILES.includes(p.type.toUpperCase())
  );

/** 주인을 잃은 지워진 것들을 모아 둔 폴더 */
export const ORPHANS_PATH = '/$OrphanFiles';

/** 지워진 파일을 찾지 않는 파일시스템 (없는 것과 구별해 알림) */
export const skipsDeleted = (fs: string) => fs === 'hfs' || fs === 'apfs';

// 포맷하자마자 저절로 생기는 것들 ($로 시작하는 것과 함께)
const MADE_BY_SYSTEM = [
  'system volume information',
  'lost+found',
  '.fseventsd',
  '.spotlight-v100',
  '.trashes',
];
/** 맨 위 폴더에 사용자의 파일이 하나도 없는지 (지워진 것도 없음): 포맷했을 수 있음 */
export const looksFormatted = (root: Pick<DiskEntry, 'name'>[]) =>
  root.every(
    ({ name }) =>
      name.startsWith('$') || MADE_BY_SYSTEM.includes(name.toLowerCase())
  );

/** 화면에 보일 파일시스템 이름 */
export const fsName = (fs: string) =>
  ({
    exfat: 'exFAT',
    ext2: 'ext2',
    ext3: 'ext3',
    ext4: 'ext4',
    hfs: 'HFS+',
    iso9660: 'ISO 9660',
  })[fs] ?? fs.toUpperCase();

/** 이미지 안 경로의 상위 폴더 ("/DCIM/a.jpg" → "/DCIM", "/a" → "/") */
export const parentPath = (path: string) =>
  path.slice(0, path.lastIndexOf('/')) || '/';

/** 파일이 들어 있는 폴더들 ("/DCIM/a.jpg" → ["/", "/DCIM"]) */
export const ancestors = (path: string) => {
  const parts = path.split('/').filter(Boolean);
  return parts.map((_, i) => '/' + parts.slice(0, i).join('/'));
};

/** 경로 표시줄의 칸들: 이미지 › 파티션 › 폴더… (누르면 그 경로로) */
export const pathCrumbs = (
  imageName: string,
  partitionName: string | null,
  path: string
) => {
  const parts = path.split('/').filter(Boolean);
  return [
    { label: imageName, path: '/' },
    ...(partitionName === null ? [] : [{ label: partitionName, path: '/' }]),
    ...parts.map((name, i) => ({
      label: name,
      path: '/' + parts.slice(0, i + 1).join('/'),
    })),
  ];
};

/** 한글 자모가 풀린 이름(맥에서 만든 파일)도 찾게 모양을 맞춤 */
export const plain = (s: string) =>
  (/[^\x00-\x7f]/.test(s) ? s.normalize('NFC') : s).toLowerCase();

const ENTRY_STATES = [
  'deleted',
  'truncated',
  'overwritten',
  'assumed',
  'doubt',
  'elsewhere',
  'suspect',
  'encrypted',
  'mismatch',
] as const;
type EntryState = (typeof ENTRY_STATES)[number];

/** 일부만 읽은 폴더의 목록들 (빠진 항목이 있을 수 있음) */
const partialLists = new WeakSet<DiskEntry[]>();
export const markPartial = (list: DiskEntry[]) => partialLists.add(list);
export const isPartial = (list?: DiskEntry[]) =>
  !!list && partialLists.has(list);

/** 내용을 그대로 믿으면 안 되는 이유들 (잘림, 덮어써짐, 조각 위치를 모름) */
export const contentHints = (
  entry: Pick<
    DiskEntry,
    | 'truncated'
    | 'overwritten'
    | 'assumed'
    | 'doubt'
    | 'elsewhere'
    | 'suspect'
    | 'closed'
  >,
  t: (
    key:
      | `${'truncated' | 'overwritten' | 'assumed'}Hint`
      | `doubtHints.${NonNullable<DiskEntry['doubt']>}`
      | `elsewhereHints.${NonNullable<DiskEntry['elsewhere']>}`
      | `suspectHints.${NonNullable<DiskEntry['suspect']>}`
      | `closedHints.${NonNullable<DiskEntry['closed']>}`
  ) => string
) => [
  ...(['truncated', 'overwritten', 'assumed'] as const)
    .filter((key) => entry[key])
    .map((key) => t(`${key}Hint`)),
  ...(entry.doubt ? [t(`doubtHints.${entry.doubt}`)] : []),
  ...(entry.elsewhere ? [t(`elsewhereHints.${entry.elsewhere}`)] : []),
  ...(entry.suspect ? [t(`suspectHints.${entry.suspect}`)] : []),
  ...(entry.closed ? [t(`closedHints.${entry.closed}`)] : []),
];

/** 항목의 상태를 글로 ("삭제됨, 덮어써짐", 보통 파일은 빈 글) */
export const entryState = (
  entry: Pick<DiskEntry, EntryState>,
  t: (key: EntryState) => string
) =>
  ENTRY_STATES.filter((key) => entry[key])
    .map((key) => t(key))
    .join(', ');

/** 화면에 보일 항목 이름 ("이름 (삭제됨, 덮어써짐)") */
export const entryLabel = (
  entry: Pick<DiskEntry, 'name' | EntryState>,
  t: (key: EntryState) => string
) => {
  const state = entryState(entry, t);
  const name = shownName(entry.name);
  return state ? `${name} (${state})` : name;
};

/**
 * 시각 비교 (정렬용): 시각이 없는 항목은 맨 앞에 모아 둠
 * (1970년 이전 시각은 음수라 '없음'을 0으로 치면 그 사이에 끼어듦)
 */
export const compareTime = (a?: number, b?: number) =>
  a === undefined || b === undefined
    ? a === b
      ? 0
      : a === undefined
        ? -1
        : 1
    : a - b;

/** NTFS의 MFT 번호, 유닉스 계열의 inode 번호 (FAT은 없음) */
export const mftNumber = (entry: Pick<DiskEntry, 'id'>) =>
  entry.id ? Number(entry.id) : undefined;

/** 내용을 메모리에 들고 있는 파일들 (나머지는 이미지 파일의 위치만 가리킴) */
const inMemory = new WeakSet<Blob>();
export const isInMemory = (file: Blob) => inMemory.has(file);

/** 0으로 찬 구간 (갑절로 묶어, 아주 큰 빈 구간도 조각 수십 개로) */
function zeros(length: number): Blob[] {
  const out: Blob[] = [];
  let block = new Blob([new Uint8Array(ZERO_CHUNK)]);
  for (let left = length; left > 0; ) {
    if (left < block.size) {
      out.push(block.slice(0, left));
      break;
    }
    out.push(block);
    left -= block.size;
    if (left >= 2 * block.size) block = new Blob([block, block]);
  }
  return out;
}

/**
 * 디스크 이미지 안의 파일을 하나의 File로 (헥스 뷰어, 분석, 해시를 그대로 쓰도록)
 *
 * 포렌식 도구의 정석 방식: 파일을 이미지 안의 위치 목록(extents)으로 바꾸고, 내용은 필요할 때 읽음
 * - 위치 목록이 있으면 이미지 파일을 그 위치대로 잘라 이어 붙임 (복사 없음, 크기 제한 없음, 조각난 파일도)
 * - 없으면(NTFS 압축, MFT 안 작은 파일) 엔진이 풀어 준 내용을 조각씩 읽어 만듦 (DISK_OPEN_LIMIT까지)
 * - E01은 이미지 파일이 압축되어 있어 위치로 자를 수 없으므로 늘 엔진이 풀어 준 내용으로
 * onMissing: 이미지가 잘려 내용의 일부가 없음 (그 자리는 0), 예외를 던지면 그만둠
 */
export async function readDiskFile(
  manager: Pick<WorkerManager, 'execute'>,
  image: File,
  info: Pick<DiskImageInfo, 'session' | 'format'>,
  partition: number,
  entry: DiskEntry,
  onMissing: (bytes: number) => void = () => undefined,
  /** ZIP: 내용이 ZIP에 적힌 것과 다름 */
  onSuspect: (suspect: NonNullable<DiskEntry['suspect']>) => void = () =>
    undefined
): Promise<File> {
  const { session } = info;
  const diskPath = entry.path;
  // 수정 시각이 없으면 지금 시각으로 꾸며 내지 않음 (화면에는 diskSource의 값을 보여 '-'로 나옴)
  const options = { lastModified: entry.modified ?? 0 };
  const { data } = await manager.execute('DISK_EXTENTS', {
    session,
    partition,
    diskPath,
  });

  if (data.suspect) onSuspect(data.suspect);
  if (data.blob) {
    const file = new File([data.blob], entry.name, options);
    inMemory.add(file);
    return file;
  }
  if (data.extents && info.format !== 'ewf') {
    if (data.missing > 0) onMissing(data.missing);
    const parts = data.extents.flatMap((e) =>
      e.zero ? zeros(e.length) : [image.slice(e.offset, e.offset + e.length)]
    );
    return new File(parts, entry.name, options);
  }

  const size = data.size;
  if (size > DISK_OPEN_LIMIT) throw new Error('DISK_FILE_TOO_LARGE');
  const parts: Uint8Array<ArrayBuffer>[] = [];
  for (let offset = 0; offset < size; offset += READ_CHUNK) {
    const { data: bytes } = await manager.execute('DISK_READ', {
      session,
      partition,
      diskPath,
      offset,
      length: Math.min(READ_CHUNK, size - offset),
    });
    // 덜 읽힌 파일을 온전한 것처럼 열지 않음
    if (bytes.length !== Math.min(READ_CHUNK, size - offset))
      throw new Error('DISK_SHORT_READ');
    parts.push(bytes as Uint8Array<ArrayBuffer>);
  }
  const file = new File(parts, entry.name, options);
  inMemory.add(file);
  return file;
}
