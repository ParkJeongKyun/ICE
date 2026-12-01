import type { WorkerManager } from '@/utils/WorkerManager';
import type {
  DiskEntry,
  DiskImageInfo,
} from '@/types/worker/analysis.worker.types';

/** 위치로 열 수 없는 파일(압축 등)을 읽을 때 한 번에 읽는 크기와 가장 큰 파일 */
const READ_CHUNK = 8 * 1024 * 1024;
export const DISK_OPEN_LIMIT = 1024 * 1024 * 1024;
/** 0 구간(sparse)을 채울 조각 크기 (같은 Blob을 되풀이해 넣으므로 메모리는 이만큼만) */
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

/**
 * 디스크 이미지처럼 보이는지 (앞 1KB만 봄)
 * - E01: 맨 앞에 "EVF" 표시 (나뉜 파일 E02… 도)
 * - GPT: 512번 위치에 "EFI PART"
 * - 볼륨 이미지: NTFS·FAT 부트 섹터
 * - MBR: 510번 위치 55AA + 파티션 항목 4개가 모두 형식에 맞고 하나 이상 채워짐
 */
export async function looksLikeDiskImage(file: File): Promise<boolean> {
  const b = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
  if (EWF_MAGIC.every((v, i) => b[i] === v)) return true;
  if (file.size < 64 * 1024) return false;
  const text = (from: number, to: number) =>
    String.fromCharCode(...b.subarray(from, to));

  if (text(512, 520) === 'EFI PART') return true;
  if (b[510] !== 0x55 || b[511] !== 0xaa) return false;
  if (text(3, 11) === 'NTFS    ') return true;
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

/** E01 취득 정보 중 보여 줄 것 (go-ewf가 주는 이름 → 번역 키), 이 순서로 */
const EWF_FIELDS: [string, string][] = [
  ['Case Number', 'caseNumber'],
  ['Evidence number', 'evidenceNumber'],
  ['Examiner name', 'examiner'],
  ['Unique description', 'description'],
  ['Acquisition date and time', 'acquired'],
  ['Model', 'model'],
  ['Serial Number', 'serial'],
  ['Notes', 'notes'],
  ['MD5', 'md5'],
  ['SHA1', 'sha1'],
];

/**
 * E01 취득 정보를 보여 줄 줄로 (번역 키, 값)
 * 취득 시각은 유닉스 초로 오면 밀리초 숫자로 바꿔 화면이 날짜 형식으로 보이게 함
 */
export function ewfDetails(
  info: Record<string, string> | null | undefined
): { key: string; value: string | number }[] {
  if (!info) return [];
  return EWF_FIELDS.filter(([name]) => info[name]).map(([name, key]) => {
    const value = info[name];
    return key === 'acquired' && /^\d{9,}$/.test(value)
      ? { key, value: Number(value) * 1000 }
      : { key, value };
  });
}

/**
 * FAT 시각은 시간대 없는 벽시계 시각이라 Go가 UTC로 넘김 → 브라우저에서도 적힌 그대로 보이도록 바꿈
 * (NTFS는 UTC로 저장되므로 그대로 두어 브라우저 시간대로 보임)
 */
export function wallClock(entry: DiskEntry): DiskEntry {
  if (!entry.local) return entry;
  // 시각 칸(연·월·일·시·분·초)을 그대로 현지 시각으로 다시 만듦
  // (시간대 차이를 더하는 방식은 서머타임이 바뀌는 날 1시간 어긋남)
  const shift = (ms?: number) => {
    if (!ms) return ms;
    const d = new Date(ms);
    return new Date(
      d.getUTCFullYear(),
      d.getUTCMonth(),
      d.getUTCDate(),
      d.getUTCHours(),
      d.getUTCMinutes(),
      d.getUTCSeconds(),
      d.getUTCMilliseconds()
    ).getTime();
  };
  return {
    ...entry,
    modified: shift(entry.modified),
    created: shift(entry.created),
    accessed: shift(entry.accessed),
  };
}

/**
 * 에이전트에게 넘길 시각 문자열
 * NTFS는 UTC(Z), FAT은 시간대 없는 벽시계 시각 그대로 (Z 없이, 브라우저 시간대에 따라 달라지지 않게)
 */
export function isoTime(ms: number, local?: boolean) {
  if (!local) return new Date(ms).toISOString();
  const d = new Date(ms);
  const pad = (n: number, w = 2) => String(n).padStart(w, '0');
  return (
    `${pad(d.getFullYear(), 4)}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
    `T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
  );
}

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
  partitionName: string,
  path: string
) => {
  const parts = path.split('/').filter(Boolean);
  return [
    { label: imageName, path: '/' },
    { label: partitionName, path: '/' },
    ...parts.map((name, i) => ({
      label: name,
      path: '/' + parts.slice(0, i + 1).join('/'),
    })),
  ];
};

/** 화면에 보일 항목 이름 (지워진 항목은 "이름 (삭제됨)") */
export const entryLabel = (
  entry: Pick<DiskEntry, 'name' | 'deleted'>,
  deletedWord: string
) => (entry.deleted ? `${entry.name} (${deletedWord})` : entry.name);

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

/** NTFS MFT 번호 (go-ntfs는 "MFT번호-속성종류-속성번호" 형태로 줌, FAT은 없음) */
export const mftNumber = (entry: Pick<DiskEntry, 'id'>) =>
  entry.id ? Number(entry.id.split('-')[0]) : undefined;

/**
 * 디스크 이미지 안의 파일을 하나의 File로 (헥스 뷰어, 분석, 해시를 그대로 쓰도록)
 *
 * 포렌식 도구의 정석 방식: 파일을 이미지 안의 위치 목록(extents)으로 바꾸고, 내용은 필요할 때 읽음
 * - 위치 목록이 있으면 이미지 파일을 그 위치대로 잘라 이어 붙임 (복사 없음, 크기 제한 없음, 조각난 파일도)
 * - 없으면(NTFS 압축, MFT 안 작은 파일) 엔진이 풀어 준 내용을 조각씩 읽어 만듦 (DISK_OPEN_LIMIT까지)
 * - E01은 이미지 파일이 압축되어 있어 위치로 자를 수 없으므로 늘 엔진이 풀어 준 내용으로
 */
export async function readDiskFile(
  manager: WorkerManager,
  image: File,
  info: Pick<DiskImageInfo, 'session' | 'format'>,
  partition: number,
  entry: DiskEntry
): Promise<File> {
  const { session } = info;
  const diskPath = entry.path;
  const options = { lastModified: entry.modified ?? Date.now() };
  const { data } = await manager.execute('DISK_EXTENTS', {
    session,
    partition,
    diskPath,
  });

  if (data.extents && info.format !== 'ewf') {
    let zero: Blob | null = null;
    const parts: Blob[] = [];
    for (const e of data.extents) {
      if (!e.zero) {
        parts.push(image.slice(e.offset, e.offset + e.length));
        continue;
      }
      zero ??= new Blob([new Uint8Array(ZERO_CHUNK)]);
      for (let left = e.length; left > 0; left -= ZERO_CHUNK)
        parts.push(left >= ZERO_CHUNK ? zero : zero.slice(0, left));
    }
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
    parts.push(bytes as Uint8Array<ArrayBuffer>);
  }
  return new File(parts, entry.name, options);
}
