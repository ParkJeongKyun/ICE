/**
 * Analysis Worker 타입
 * 검색, EXIF·PE 분석, 디스크 이미지 탐색
 */

import type {
  BytePattern,
  SearchCursor,
  SearchMatch,
} from '@/utils/byteSearch';
import { WorkerStats } from './index.worker.types';
import { AnalysisStatus, ExifInfo, TextChunkInfo, PeInfo } from '@/types';
import type { TimeKey } from '@/utils/diskImage';
import type { TimeZoneMode } from '@/utils/formatters';

// ============================================================================
// Request
// ============================================================================

export type AnalysisWorkerRequestType =
  | 'SEARCH'
  | 'PROCESS_ANALYSIS'
  | 'LOAD_ENGINE'
  | 'DISK_OPEN'
  | 'DISK_LIST'
  | 'DISK_SCAN'
  | 'DISK_QUERY'
  | 'DISK_EXTENTS'
  | 'DISK_READ'
  | 'DISK_HASH'
  | 'DISK_FIND'
  | 'DISK_LOCATE'
  | 'DISK_PEEK'
  | 'DISK_LOST'
  | 'DISK_UNLOCK'
  | 'DISK_CLOSE';

// disk: 디스크 이미지 탐색 엔진 (설정과 상관없이 탐색기를 열 때만 로드)
export type EngineType = 'image' | 'pe' | 'disk';

export interface AnalysisWorkerRequest {
  type: AnalysisWorkerRequestType;
  id: string; // WorkerManager에서 생성한 랜덤 UUID ID (내부 추적 포함)
  file?: File;
  // E01처럼 여러 파일로 나뉜 디스크 이미지 (E01, E02…)
  files?: File[];
  patterns?: BytePattern[];
  from?: SearchCursor;
  engineType?: EngineType;
  path?: string;
  // 디스크 이미지 탐색: 열린 이미지(세션), 파티션 번호, 이미지 안 경로, 읽을 범위
  session?: number;
  partition?: number;
  /** DISK_LOST: 처음부터 */
  restart?: boolean;
  diskPath?: string;
  offset?: number;
  length?: number;
  // 이미지 전체 색인: 만들기, 찾을 조건
  step?: DiskScanAction;
  check?: boolean;
  query?: DiskQuery;
  // 디스크 내용 찾기: 최대 개수, 주인을 찾을 자리들 (null이면 이어서)
  max?: number;
  offsets?: number[] | null;
  // 디스크 크기
  size?: number;
  /** DISK_UNLOCK: 암호나 복구 키 (비면 키가 필요한지만 알아봄) */
  secret?: string;
  /** DISK_OPEN: 다시 열 때 함께 풀 볼륨 */
  secrets?: DiskSecret[];
}

// ============================================================================
// Response Payloads (external use)
// ============================================================================

export interface AnalysisResult {
  data: {
    mimeType: string;
    extension: string;
    exifInfo?: ExifInfo;
    textChunkData?: TextChunkInfo;
    peData?: PeInfo;
    engines: {
      core: boolean;
      image: boolean;
      pe: boolean;
    };
    // 활성화된 엔진이 아직 로딩 중이라 해당 분석을 건너뛰었는지 여부
    engineNotReady?: boolean;
    // 분석을 어떻게 했는지 (건너뛰었다면 그 이유)
    analysis: AnalysisStatus;
  };
  stats?: WorkerStats; // optional로 변경 (ExecuteResponse와 일치)
}

// ============================================================================
// WASM
// ============================================================================

// ============================================================================
// WASM Response Types
// ============================================================================

export interface WasmResponse<T = any> {
  success: boolean;
  found: boolean;
  isEmpty: boolean;
  data: T;
  error: string;
}

export type WasmExifResponse = WasmResponse<string>; // JSON string of exifData

export type WasmTextChunkResponse = WasmResponse<string>; // JSON string of textChunkData

export interface WasmDetectTypeData {
  mimeType: string;
  extension: string;
}
export type WasmDetectTypeResponse = WasmResponse<WasmDetectTypeData>;

export type WasmDetectTypeFunction = (file: File) => WasmDetectTypeResponse;

export type WasmExifFunction = (
  data: File,
  mimeType: string,
  extension: string
) => WasmExifResponse;

export type WasmPeResponse = WasmResponse<string>; // JSON string of PeInfo

export type WasmPeFunction = (
  data: File,
  mimeType: string,
  extension: string
) => WasmPeResponse;

// ============================================================================
// 디스크 이미지 탐색 (engine/disk, src/workers/disk)
// ============================================================================

/** 이미지 안의 파티션 (파티션 표가 없는 볼륨 이미지는 index 0 하나) */
export interface DiskPartition {
  index: number;
  start: number; // 이미지 안 시작 위치 (바이트)
  size: number;
  type: string; // MBR 종류 번호(0x07 등) 또는 GPT 종류
  fs: string; // fat12, fat16, fat32, exfat, ntfs, ext2, ext3, ext4, hfs, apfs, iso9660, ufs1, ufs2, '' (모름)
  /** APFS: 같은 자리(컨테이너)에 있는 볼륨 가운데 몇 번째인지 (1부터) */
  volume?: number;
  label?: string;
  kind?: string; // 알아보지만 읽지 못하는 볼륨 (XFS, LVM, BitLocker…)
  encrypted?: boolean; // 볼륨 전체가 암호화됨 (BitLocker, LUKS, APFS의 FileVault)
  /** BitLocker 잠금을 푼 볼륨: 푼 방법 (clear: 보호가 일시 중지되어 키가 이미지 안에 있음) */
  unlocked?: 'password' | 'recovery' | 'clear';
  /** 잠금을 푼 볼륨에 암호화되지 않은 자리가 섞여 있음 (사용 중인 공간만 암호화함, SSD가 비운 자리) */
  mixed?: boolean;
  also?: string; // 같은 자리에 흔적이 남은 다른 파일시스템 (보이는 것이 옛것일 수 있음), 'UDF'는 CD에 함께 든 것
}

/**
 * BitLocker 볼륨의 잠금을 풀려고 한 결과
 * open: 풀림, need: 키가 필요함, wrong: 키가 다름, usedOnly: 쓰는 곳만 암호화했는데 어디가 평문인지 적은 표를 읽지 못함,
 * busy: 암호화하거나 푸는 도중, unsupported: 풀 수 없는 방식이거나 망가짐
 */
export type DiskUnlockState =
  | 'open'
  | 'need'
  | 'wrong'
  | 'usedOnly'
  | 'busy'
  | 'unsupported';
export interface DiskUnlockResult {
  state: DiskUnlockState;
  /** 이 볼륨의 복구 키를 찾는 번호 (복구 키와 함께 저장되는 키 ID) */
  keyId?: string;
  /** 풀렸을 때 다시 읽은 이미지 정보 */
  info?: DiskImageInfo;
}
/** 다시 열 때 함께 풀 볼륨 */
export interface DiskSecret {
  partition: number;
  secret: string;
}

export type DiskNote =
  | 'gptBackup'
  | 'gptChecksum'
  | 'gptDiffers'
  | 'gptMissing'
  | 'partitionOutside'
  | 'partitionCut'
  | 'extendedDamaged'
  | 'gptIgnored'
  | 'volumeAndPartitions'
  | 'startCorrupt'
  | 'readErrors'
  // ZIP: 목록에 없는 항목의 흔적, 앞·뒤에 붙은 다른 데이터, 짐작한 이름의 인코딩
  | 'zipUnlisted'
  | 'zipPartlyChecked'
  | 'zipBefore'
  | 'zipAfter'
  | 'zipNamesCP949'
  | 'zipNamesShift_JIS'
  | 'zipNamesCP437';

/** 열린 디스크 이미지 */
export interface DiskImageInfo {
  session: number;
  table: string; // mbr, gpt, none, zip
  partitions: DiskPartition[];
  // 파티션 표에서 알려야 할 것 (GPT가 망가짐, 이미지가 잘림…)
  notes?: DiskNote[] | null;
  // raw: dd 같은 날 이미지, ewf: E01 (압축되어 파일 위치로 이미지 파일을 잘라 쓸 수 없음)
  // zip: 디스크가 아니라 파일 묶음 (파티션 하나로 보임)
  format: 'raw' | 'ewf' | 'zip';
  size: number; // 디스크 크기 (E01은 압축을 푼 크기)
  // E01에 기록된 취득 정보 (사건 번호, 조사관, 취득 시각…)와 저장된 MD5·SHA1
  info?: Record<string, string> | null;
}

/** 폴더 안의 항목 (시각은 유닉스 밀리초) */
export interface DiskEntry {
  name: string;
  path: string;
  dir: boolean;
  size: number;
  modified?: number;
  created?: number;
  accessed?: number;
  changed?: number; // NTFS: MFT 레코드가, 유닉스 계열: inode가 바뀐 시각
  removed?: number; // ext: 지운 시각
  link?: string; // 심볼릭 링크가 가리키는 경로
  owner?: string; // 유닉스 계열: 권한과 소유자 ("-rwxr-xr-x 1000:1000")
  /** NTFS: 이름 속성($FILE_NAME)의 만든·수정·MFT 수정·접근 시각 (0이면 모름) */
  nameTimes?: number[];
  encrypted?: boolean; // NTFS: EFS로 암호화됨 (내용은 암호화된 그대로)
  ads?: boolean; // 파일에 딸린 내용: NTFS의 ADS, 맥의 리소스 포크·확장 속성 (시각은 파일의 것)
  /** 내용으로 알아낸 형식 (확장자 검사를 했을 때만, 모르는 형식이면 unknown) */
  content?: string;
  mismatch?: boolean; // 확장자와 내용의 형식이 다름
  id?: string; // NTFS의 MFT 번호, 유닉스 계열의 inode 번호
  deleted?: boolean; // 지워진 항목 (FAT: 다른 파일이 쓰지 않는 클러스터를 모아 복구)
  truncated?: boolean; // 연 파일의 일부가 이미지에 없음 (잘린 이미지, 그 자리는 0으로 채움)
  assumed?: boolean; // 지워진 항목의 조각 위치가 남지 않아 이어져 있었다고 보고 읽음
  /**
   * 지워진 항목의 내용을 확신할 수 없는 이유
   * shared: 지워진 다른 파일도 같은 자리를 썼음, unknown: 다시 쓰였는지 확인할 수 없음,
   * cloud: 일부만 내려받은 온라인 파일, unproven: 포맷 전의 파일인데 내용이 이름과 맞는지 확인하지 못함
   */
  doubt?: 'shared' | 'unknown' | 'cloud' | 'unproven' | 'mixed';
  /** NTFS $BadClus:$Bad에 저장된 것이 하나도 없음 (크기만 볼륨만 함) */
  hole?: boolean;
  /** 내용이 이 이미지에 없음 (열 수 없음): 온라인 전용, 중복 제거 저장소, WIM 파일 안 */
  elsewhere?: 'cloud' | 'dedup' | 'wim' | 'place';
  /** ZIP: 푼 내용의 CRC가 적힌 값과 다름, 파일 앞의 헤더가 목록과 다름 (연 뒤에만 앎) */
  suspect?: 'crc' | 'header';
  /** ZIP: 열 수 없는 이유 (암호가 걸림, 풀 수 없는 압축 방식) */
  closed?: 'password' | 'method';
  overwritten?: boolean; // 지워진 항목이 있던 자리를 지금 다른 파일이 씀 (내용이 원래 것이 아닐 수 있음)
  local?: boolean; // 시간대 없는 벽시계 시각 (FAT, 시간대를 적지 않은 exFAT)
}

export type DiskScanAction = 'start' | 'next' | 'stop';

/** 이미지 전체를 훑는 한 토막의 결과 (지금까지의 합계) */
export interface DiskScanStep {
  done: boolean;
  /** 색인에 담은 항목 수, 읽은 폴더 수 */
  entries: number;
  folders: number;
  /** 읽지 못했거나 일부만 읽은 폴더 수 (빠진 파일이 있을 수 있음) */
  failed: number;
  /** 항목이 너무 많아 나머지를 담지 못함 */
  capped: boolean;
  /** 확장자 검사를 하지 못한 파일 수 (읽지 못함, 암호화됨, 덮어써짐), 검사하지 않았으면 0 */
  unchecked: number;
}

/** 이미지 전체에서 찾기 · 타임라인의 조건 */
export interface DiskQuery {
  view: 'search' | 'timeline';
  /** 이름 (*, ? 가능), /가 있으면 경로에서 */
  text: string;
  /** picture: 사진·그림의 확장자이거나 (내용을 확인한 색인이면) 내용이 그림인 파일 */
  /** mismatch: 확장자와 내용이 다른 파일 (파일마다 내용을 읽어 확인한 색인이 있어야 함) */
  kind:
    | 'all'
    | 'file'
    | 'folder'
    | 'picture'
    | 'deleted'
    | 'encrypted'
    | 'mismatch';
  /** 이 폴더 안만 (하위 폴더까지) */
  under?: { partition: number; path: string };
  /** 찾기의 정렬 (타임라인은 늘 시각순) */
  sort?: 'path' | 'name' | 'size' | 'modified' | 'created';
  desc?: boolean;
  /** 시간대 없는 시각(FAT)을 어느 시간대로 보고 늘어놓을지 */
  timeZone: TimeZoneMode;
  /** 타임라인: $FILE_NAME의 시각도 */
  nameTimes?: boolean;
  /** 타임라인의 기간 (유닉스 밀리초, to는 포함하지 않음) */
  from?: number;
  to?: number;
}

export interface DiskQueryRow {
  partition: number;
  entry: DiskEntry;
  /** 타임라인: 이 줄의 시각과 어느 시각들인지 */
  event?: { ms: number; keys: TimeKey[] };
}

export interface DiskQueryResult {
  /** 어느 색인의 결과인지: 다시 만들면 바뀜 (줄의 번호가 달라졌을 수 있음) */
  version: string;
  total: number;
  /** 시간대 없는 시각이 섞여 있음 */
  local: boolean;
  /** 타임라인: 조건에 맞지만 줄이 없는 항목 수 (시각이 없는 파일, 파일과 시각이 같은 ADS) */
  omitted: number;
  /** 색인에서 빠진 것: 읽지 못했거나 일부만 읽은 폴더 수, 너무 많아 담은 데까지의 항목 수 */
  unread: number;
  cappedAt?: number;
  unchecked: number;
  /** 찾은 파일들의 크기 합 (찾기만) */
  bytes: number;
  rows: DiskQueryRow[];
}

/** 디스크 전체 해시의 한 토막을 계산한 결과 (hashes는 끝까지 읽었을 때만) */
export interface DiskHashStep {
  next: number; // 다음에 이어서 읽을 위치
  hashes?: { md5: string; sha1: string };
  damaged?: boolean; // 지금까지 읽은 곳에 손상되어 0으로 채운 조각이 있음
}

/** 파일 내용의 한 조각이 이미지 안 어디에 있는지 (zero면 디스크에 없는 0 구간) */
export interface DiskExtent {
  offset: number;
  length: number;
  zero?: boolean;
}

/** extents가 null이면 위치로 나타낼 수 없는 파일 (압축, MFT 안 작은 파일): DISK_READ로 읽음 */
export interface DiskFileExtents {
  size: number;
  extents: DiskExtent[] | null;
  missing: number; // 이미지 끝을 넘어 내용이 없는 크기 (잘린 이미지)
  /** ZIP: 푼 내용 (압축하지 않은 파일은 extents로) */
  blob?: Blob;
  suspect?: DiskEntry['suspect'];
}

/** 디스크의 한 자리: 든 파티션(-1이면 어디에도 없음)과 쓰임 */
export interface DiskSpot {
  partition: number;
  use: 'free' | 'used' | 'unknown' | 'outside';
}

/** 디스크의 hit번째 자리가 이 파일의 것임 */
export interface DiskOwner {
  hit: number;
  partition: number;
  entry: DiskEntry;
  /** 파일 안의 위치 (아래 셋이면 뜻이 없음) */
  offset: number;
  /** 내용이 아니라 파일의 MFT 레코드 안 (이름, 작은 파일의 내용 등) */
  inRecord?: boolean;
  /** 파일 끝 뒤에 남은 자리 (슬랙) */
  slack?: boolean;
  /** 압축된 내용 (풀기 전의 바이트) */
  packed?: boolean;
  /** 작을수록 믿을 만함 (지금 파일의 내용 → 레코드 → 남은 자리 → 지워진 파일) */
  rank: number;
}

/** 디스크를 이어서 훑는 것으로는 다 찾을 수 없는 파일 (joints가 없으면 압축됨) */
export interface DiskHardFile {
  partition: number;
  entry: DiskEntry;
  joints?: number[];
  /** 찾아볼 크기 (압축된 파일에서 내용이 저장된 데까지) */
  size: number;
}

/** 파일 안에서 찾은 것 (index는 파일 안의 위치) */
export interface DiskFileMatch {
  partition: number;
  entry: DiskEntry;
  match: SearchMatch;
}

export interface DiskFindStep {
  matches: SearchMatch[];
  /** 이어서 찾을 자리 (디스크 끝까지 찾았으면 없음) */
  next?: SearchCursor;
  /** 이미지가 손상되어 읽지 못한 크기 */
  damaged: number;
}

/** FAT의 빈 자리에서 주인 없는 폴더를 찾는 한 토막 */
export interface DiskLostStep {
  read: number;
  total: number;
  /** 끝난 뒤에: 찾은 폴더와 파일의 수 */
  folders: number;
  files: number;
  /** 읽지 못한 곳이 있거나 너무 많아 멈춤 */
  partial: boolean;
  done: boolean;
}

export interface DiskLocateStep {
  /** 처음 부를 때만: 자리마다 든 파티션과 쓰임 */
  spots: DiskSpot[] | null;
  owners: DiskOwner[];
  matches: DiskFileMatch[];
  /** 읽지 못했거나 일부만 읽은 폴더, 읽지 못한 파일의 수 */
  failed: number;
  unread: number;
  /** 파일 안에서 찾은 것이 최대 개수를 넘어 더 찾지 않음 */
  capped: boolean;
  done: boolean;
}

// PNG 메타데이터 함수 (EXIF와 동일하게 JSON 문자열 반환)
export type WasmTextChunkFunction = (
  data: File,
  mimeType: string,
  extension: string
) => WasmTextChunkResponse;
