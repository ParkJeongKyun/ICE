/**
 * Worker 공통 유틸 함수들
 */

/**
 * WorkerStats 생성 헬퍼 함수
 * 워커에서는 progress/eta를 계산하지 않음 (useProgress에서 계산)
 */
export function createStats(
  id: string,
  duration: number,
  bytesRead: number,
  totalBytes: number,
  fileName: string
) {
  const speedMBps =
    bytesRead && duration > 0 ? bytesRead / 1024 / 1024 / (duration / 1000) : 0;
  return {
    id,
    speed: speedMBps,
    durationMs: duration,
    durationSec: duration / 1000,
    // 여러 엔진이 같은 구간을 다시 읽거나 검색 청크가 겹쳐도 "처리량 / 전체"가 100%를 넘지 않도록
    processedBytes:
      totalBytes > 0 ? Math.min(bytesRead, totalBytes) : bytesRead,
    totalBytes,
    fileName,
  };
}

/**
 * 파일 크기에 따른 동적 진행률 보고 간격 계산
 * - analysis.worker: bytes 단위만 필요
 * - hash.worker: bytes + ms 단위 필요
 */
export function calculateProgressInterval(fileSize: number): {
  bytes: number;
  ms: number;
} {
  if (fileSize < 100 * 1024 * 1024) {
    // 100MB 미만: 1% 또는 500ms마다
    return {
      bytes: Math.max(1024 * 1024, Math.floor(fileSize * 0.01)),
      ms: 500,
    };
  } else if (fileSize < 1024 * 1024 * 1024) {
    // 100MB ~ 1GB: 2% 또는 1000ms마다
    return {
      bytes: Math.floor(fileSize * 0.02),
      ms: 1000,
    };
  } else {
    // 1GB 이상: 5% (많아도 128MB, 수백 GB에서 멈춘 것처럼 보이지 않게) 또는 2000ms마다
    return {
      bytes: Math.min(Math.floor(fileSize * 0.05), 128 * 1024 * 1024),
      ms: 2000,
    };
  }
}
