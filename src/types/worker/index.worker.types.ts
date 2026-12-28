/**
 * 모든 워커에서 공통으로 사용하는 타입들
 */

import type { YaraMatch, YaraSource } from '@/types/yara';
import type {
  BytePattern,
  SearchCursor,
  SearchFound,
} from '@/utils/byteSearch';
import type { HashResult, HashType } from './hash.worker.types';
import type {
  AnalysisResult,
  AnalysisWorkerRequest,
  DiskEntry,
  DiskFileExtents,
  DiskFindStep,
  DiskLostStep,
  DiskSecret,
  DiskUnlockResult,
  DiskHashStep,
  DiskLocateStep,
  DiskImageInfo,
  DiskQuery,
  DiskQueryResult,
  DiskScanAction,
  DiskScanStep,
  EngineType,
} from './analysis.worker.types';

/**
 * 워커 응답의 통합 stats 구조
 * 모든 Progress/Result에서 동일한 형태로 사용
 */
/** 진행 중인 일을 모두 합친 양 (바이트) */
export interface WorkProgress {
  done: number;
  total: number;
}

export interface WorkerStats {
  id: string; // 요청의 고유 ID (WorkerManager에서 생성한 랜덤 UUID)
  durationMs: number; // 처리 시간 (밀리초)
  durationSec: number; // 처리 시간 (초)
  processedBytes: number; // 처리된 바이트
  totalBytes: number; // 전체 파일 바이트
  fileName: string; // 파일명
  speed: number; // ✅ 처리 속도 (MB/s) - 숫자값만, 포매팅은 UI에서 처리
}

// ============================================================================
// 1단계: 공통 타입 규격(Contract) 정의
// ============================================================================

/**
 * TaskMap: 어떤 요청(req)을 보내면 어떤 결과(res)가 오는지 매핑
 * 새로운 워커 기능 추가 시: 여기에 타입 한 줄만 추가하면 됩니다
 */
export type TaskMap = {
  PROCESS_HASH: {
    req: { file: File; hashType?: HashType; hashTypes?: HashType[] };
    res: HashResult['data'];
  };
  PROCESS_ANALYSIS: {
    req: { file: File };
    res: AnalysisResult['data'];
  };
  // 파일 전체에서 패턴 찾기 (from: 앞의 결과에 이어서)
  SEARCH: {
    req: { file: File; patterns: BytePattern[]; from?: SearchCursor };
    res: SearchFound;
  };
  // YARA: 규칙 준비 (파일마다 잘못된 이유, 괜찮으면 null), 파일 하나 검사
  YARA_COMPILE: {
    req: { sources: YaraSource[] };
    res: { errors: (string | null)[] };
  };
  YARA_SCAN: { req: { file: File }; res: { matches: YaraMatch[] } };
  LOAD_ENGINE: {
    req: { engineType: EngineType; path: string };
    res: void;
  };
  // 디스크 이미지 탐색
  DISK_OPEN: {
    req: { file: File; files?: File[]; secrets?: DiskSecret[] };
    res: DiskImageInfo;
  };
  DISK_LIST: {
    req: { session: number; partition: number; diskPath: string };
    // partial: 망가졌거나 잘려 일부만 읽음 (빠진 항목이 있을 수 있음)
    res: { entries: DiskEntry[]; partial: boolean };
  };
  // 이미지의 모든 폴더를 한 토막씩 이어서 읽어 워커 안에 색인을 만듦 (start: 처음부터, stop: 그만두고 버림, check: 파일마다 내용의 형식도 확인)
  DISK_SCAN: {
    req: { session: number; step: DiskScanAction; check?: boolean };
    res: DiskScanStep;
  };
  // 다 만든 색인에서 찾음 (offset부터 length줄)
  DISK_QUERY: {
    req: {
      session: number;
      query: DiskQuery;
      offset: number;
      length: number;
    };
    res: DiskQueryResult;
  };
  DISK_EXTENTS: {
    req: { session: number; partition: number; diskPath: string };
    res: DiskFileExtents;
  };
  DISK_READ: {
    req: {
      session: number;
      partition: number;
      diskPath: string;
      offset: number;
      length: number;
    };
    res: Uint8Array;
  };
  // 디스크 전체 해시를 한 토막씩 이어서 계산 (offset 0이면 처음부터, 그 뒤로는 앞 결과의 next부터)
  DISK_HASH: {
    req: { session: number; offset: number; length: number };
    res: DiskHashStep;
  };
  // 디스크 전체의 내용에서 한 토막씩 찾음 (from부터 length만큼 안에서 시작하는 것, size는 디스크 크기)
  DISK_FIND: {
    req: {
      session: number;
      size: number;
      patterns: BytePattern[];
      from: SearchCursor;
      length: number;
      max: number;
    };
    res: DiskFindStep;
  };
  // 찾은 자리들이 어느 파일의 것인지 모든 파일을 한 토막씩 훑음 (offsets가 null이면 이어서)
  // patterns를 주면, 디스크를 훑는 것으로 다 찾을 수 없는 파일(압축, 조각남)은 파일의 내용에서도 찾음
  DISK_LOCATE: {
    req: {
      session: number;
      offsets: number[] | null;
      patterns?: BytePattern[];
    };
    res: DiskLocateStep;
  };
  // FAT 파티션의 빈 자리에서 주인 없는 폴더를 한 토막씩 찾음 (끝나면 맨 위 폴더의 $OrphanFiles에 보임)
  DISK_LOST: {
    req: { session: number; partition: number; restart: boolean };
    res: DiskLostStep;
  };
  // 디스크의 한 부분을 그대로 읽음 (damaged: 손상되어 0으로 채운 곳이 있음)
  DISK_PEEK: {
    req: { session: number; offset: number; length: number };
    res: { bytes: Uint8Array; damaged: boolean };
  };
  // BitLocker 파티션의 잠금을 풂 (secret이 비면 키가 필요한지, 어느 복구 키인지만 알아봄)
  DISK_UNLOCK: {
    req: { session: number; partition: number; secret: string };
    res: DiskUnlockResult;
  };
  DISK_CLOSE: {
    req: { session: number };
    res: void;
  };
};

/**
 * 워커 -> 매니저: 워커가 매니저에게 보내는 표준 메시지
 * 🚀 id를 루트 레벨로 이동하여 에러 시에도 안전하게 추적 가능
 */
export interface StandardWorkerResponse<T = unknown> {
  id?: string; // 🚀 루트 레벨로 이동! (WASM_READY 등 id가 없는 경우를 위해 optional)
  status: 'SUCCESS' | 'PROGRESS' | 'ERROR' | 'WASM_READY'; // 상태 통일
  taskType?: keyof TaskMap; // 'PROCESS_HASH' 등
  data?: T; // 실제 결과물
  stats?: WorkerStats; // 통계(진행률 등)
  errorCode?: string;
}

/**
 * 매니저 -> 컴포넌트: execute() 호출 시 컴포넌트가 받는 최종 응답값
 */
export interface ExecuteResponse<T> {
  data: T; // 실제 결과물 (자동 완성 지원)
  stats?: WorkerStats; // 에러나 특수 상황 대비 optional
}
