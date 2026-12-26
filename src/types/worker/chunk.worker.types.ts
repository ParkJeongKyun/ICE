/**
 * Chunk Worker 타입
 */

// ============================================================================
// Request
// ============================================================================

export type ChunkWorkerRequestType = 'READ_CHUNK' | 'CANCEL_ALL';

export interface ReadChunkRequest {
  type: 'READ_CHUNK';
  /** 어느 파일의 요청인지 (응답에 그대로 돌아옴) */
  source: number;
  file: File;
  offset: number;
  length: number;
  priority: number;
}

export interface CancelAllRequest {
  type: 'CANCEL_ALL';
}

export type ChunkWorkerRequest = ReadChunkRequest | CancelAllRequest;

// ============================================================================
// Response (StandardWorkerResponse 형식 사용)
// ============================================================================

/**
 * Chunk Worker 응답 데이터
 * status: 'SUCCESS' -> data: ChunkSuccessData
 * status: 'ERROR' -> data: ChunkErrorData
 */
export interface ChunkSuccessData {
  source: number;
  offset: number;
  buffer: ArrayBuffer;
}

export interface ChunkErrorData {
  source: number;
  offset: number;
}
