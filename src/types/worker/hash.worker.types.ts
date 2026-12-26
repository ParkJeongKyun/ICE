/**
 * Hash Worker 타입
 */

import { WorkerStats } from './index.worker.types';

// Request
export type HashWorkerRequestType = 'PROCESS_HASH';
export type HashType = 'sha256' | 'sha512' | 'md5' | 'sha1' | 'crc32'; // crc32: ZIP으로 내보낼 때

export interface HashWorkerRequest {
  type: HashWorkerRequestType;
  id: string; // WorkerManager에서 생성한 랜덤 UUID ID
  file: File;
  hashType?: HashType; // 기본값: sha256
  /** 여러 해시를 파일을 한 번만 읽어 함께 계산 (결과는 hashes) */
  hashTypes?: HashType[];
}

export interface HashResult {
  data: {
    hash: string;
    hashType: HashType;
    hashes: Partial<Record<HashType, string>>;
  };
  stats?: WorkerStats; // optional로 변경 (ExecuteResponse와 일치)
}
