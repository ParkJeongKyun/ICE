/**
 * Analysis Worker 타입
 * Search (HEX/ASCII) + EXIF 처리를 하나의 WASM으로 통합
 */

import { WorkerStats } from './index.worker.types';
import { AnalysisStatus, ExifInfo, TextChunkInfo, PeInfo } from '@/types';

// ============================================================================
// Request
// ============================================================================

export type AnalysisWorkerRequestType =
  | 'SEARCH_HEX'
  | 'SEARCH_ASCII'
  | 'PROCESS_ANALYSIS'
  | 'LOAD_ENGINE'
  | 'DISK_OPEN'
  | 'DISK_LIST'
  | 'DISK_EXTENTS'
  | 'DISK_READ'
  | 'DISK_CLOSE';

// disk: 디스크 이미지 탐색 엔진 (설정과 상관없이 탐색기를 열 때만 로드)
export type EngineType = 'image' | 'pe' | 'disk';

export interface LoadEngineRequest {
  type: 'LOAD_ENGINE';
  id: string;
  engineType: EngineType;
  path: string;
}

export interface AnalysisWorkerRequest {
  type: AnalysisWorkerRequestType;
  id: string; // WorkerManager에서 생성한 랜덤 UUID ID (내부 추적 포함)
  file?: File;
  // E01처럼 여러 파일로 나뉜 디스크 이미지 (E01, E02…)
  files?: File[];
  pattern?: Uint8Array; // Uint8Array로 변경
  ignoreCase?: boolean;
  engineType?: EngineType;
  path?: string;
  // 디스크 이미지 탐색: 열린 이미지(세션), 파티션 번호, 이미지 안 경로, 읽을 범위
  session?: number;
  partition?: number;
  diskPath?: string;
  offset?: number;
  length?: number;
  options?: {
    enabled?: boolean;
    mimeType?: string;
    extension?: string;
    image?: {
      enabled: boolean;
      exif: boolean;
      textChunk: boolean;
    };
    pe?: boolean;
  };
}

// ============================================================================
// Response Payloads (external use)
// ============================================================================

export interface SearchResult {
  data: {
    indices: Array<{ index: number; offset: number }>;
  };
  stats?: WorkerStats; // optional로 변경 (ExecuteResponse와 일치)
}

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

export interface SearchOptions {
  ignoreCase?: boolean;
  maxResults?: number;
}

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

export type WasmSearchResponse = WasmResponse<string>; // JSON string of indices

export type WasmExifResponse = WasmResponse<string>; // JSON string of exifData

export type WasmTextChunkResponse = WasmResponse<string>; // JSON string of textChunkData

export interface WasmDetectTypeData {
  mimeType: string;
  extension: string;
}
export type WasmDetectTypeResponse = WasmResponse<WasmDetectTypeData>;

export type WasmDetectTypeFunction = (file: File) => WasmDetectTypeResponse;

export type WasmSearchFunction = (
  file: File,
  pattern: Uint8Array,
  options?: SearchOptions
) => WasmSearchResponse;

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
// 디스크 이미지 탐색 (ice_disk.wasm)
// ============================================================================

/** 이미지 안의 파티션 (파티션 표가 없는 볼륨 이미지는 index 0 하나) */
export interface DiskPartition {
  index: number;
  start: number; // 이미지 안 시작 위치 (바이트)
  size: number;
  type: string; // MBR 종류 번호(0x07 등) 또는 GPT 종류
  fs: string; // fat12, fat16, fat32, ntfs, '' (모름)
  label?: string;
  kind?: string; // 알아보지만 아직 읽지 못하는 파일시스템 (exFAT, ext)
}

/** 열린 디스크 이미지 */
export interface DiskImageInfo {
  session: number;
  table: string; // mbr, gpt, none
  partitions: DiskPartition[];
  // raw: dd 같은 날 이미지, ewf: E01 (압축되어 파일 위치로 이미지 파일을 잘라 쓸 수 없음)
  format: 'raw' | 'ewf';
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
  id?: string; // NTFS MFT 번호
  deleted?: boolean; // 지워진 항목 (FAT: 첫 바이트 0xE5, 첫 클러스터부터 이어 읽어 복구)
  local?: boolean; // 시간대 없는 벽시계 시각 (FAT)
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
}

export type WasmDiskOpenFunction = (
  file: File | File[]
) => WasmResponse<string>;
export type WasmDiskListFunction = (
  session: number,
  partition: number,
  path: string
) => WasmResponse<string>;
export type WasmDiskExtentsFunction = (
  session: number,
  partition: number,
  path: string
) => WasmResponse<string>;
export type WasmDiskReadFunction = (
  session: number,
  partition: number,
  path: string,
  offset: number,
  length: number
) => WasmResponse<Uint8Array>;
export type WasmDiskCloseFunction = (session: number) => WasmResponse<null>;

// PNG 메타데이터 함수 (EXIF와 동일하게 JSON 문자열 반환)
export type WasmTextChunkFunction = (
  data: File,
  mimeType: string,
  extension: string
) => WasmTextChunkResponse;
