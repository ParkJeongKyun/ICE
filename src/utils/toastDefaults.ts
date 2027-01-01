import { MessageType } from '@/contexts/MessageContext/MessageContext';

export const TOAST_DEFAULTS: Record<
  string,
  { type: MessageType; duration: number }
> = {
  // 워커
  WORKER_CREATION_FAILED: { type: 'error', duration: 10000 },
  WORKER_ERROR: { type: 'error', duration: 10000 },

  // 웹어셈블리
  WASM_LOAD_FAILED: { type: 'error', duration: 10000 },
  WASM_NOT_READY: { type: 'error', duration: 10000 },
  ENGINE_LOAD_FAILED: { type: 'error', duration: 10000 },
  ENGINE_LOADING: { type: 'warning', duration: 8000 },
  APP_UPDATED: { type: 'warning', duration: 15000 },

  // 파일
  FILE_PROCESSING_FAILED: { type: 'error', duration: 10000 },
  OPEN_TOO_MANY: { type: 'warning', duration: 8000 },

  // 디스크 이미지 탐색
  DISK_ENGINE_FAILED: { type: 'error', duration: 10000 },
  DISK_OPEN_FAILED: { type: 'warning', duration: 8000 },
  DISK_FILE_TRUNCATED: { type: 'warning', duration: 8000 },
  DISK_LIST_FAILED: { type: 'error', duration: 8000 },
  DISK_SCAN_FAILED: { type: 'error', duration: 8000 },
  DISK_READ_FAILED: { type: 'error', duration: 8000 },
  DISK_FILE_TOO_LARGE: { type: 'warning', duration: 8000 },
  DISK_EWF_SEGMENTS: { type: 'warning', duration: 10000 },
  DISK_FILE_ELSEWHERE: { type: 'warning', duration: 8000 },
  DISK_EWF_MIXED: { type: 'error', duration: 10000 },
  DISK_EWF_TOO_LARGE: { type: 'error', duration: 10000 },

  // ZIP
  ZIP_OPEN_FAILED: { type: 'warning', duration: 8000 },
  ZIP_READER_FAILED: { type: 'error', duration: 10000 },
  ZIP_ENCRYPTED: { type: 'warning', duration: 8000 },
  ZIP_METHOD: { type: 'warning', duration: 8000 },
  ZIP_DAMAGED: { type: 'error', duration: 8000 },
  ZIP_CRC: { type: 'warning', duration: 10000 },
  ZIP_HEADER: { type: 'warning', duration: 10000 },

  // 북마크
  CASE_NOT_RESUMED: { type: 'warning', duration: 8000 },
  BOOKMARK_NOT_OPEN: { type: 'warning', duration: 8000 },
  BOOKMARK_CHANGED: { type: 'warning', duration: 10000 },
  BOOKMARK_READ_FAILED: { type: 'error', duration: 8000 },
  BOOKMARK_EXISTS: { type: 'info', duration: 4000 },
  BOOKMARKS_LOADED: { type: 'success', duration: 4000 },
  BOOKMARKS_INVALID: { type: 'error', duration: 8000 },

  // 분석
  ANALYSIS_ERROR: { type: 'error', duration: 10000 },
  ANALYSIS_TIMEOUT: { type: 'error', duration: 10000 },
  ANALYSIS_SUCCESS: { type: 'success', duration: 4000 },

  // 검색
  SEARCH_TIMEOUT: { type: 'error', duration: 10000 },
  SEARCH_OFFSET_OUT_OF_RANGE: { type: 'warning', duration: 4000 },
  SEARCH_ERROR: { type: 'error', duration: 10000 },
  SEARCH_CANCELLED: { type: 'info', duration: 4000 },

  // 복사
  COPY_SUCCESS: { type: 'info', duration: 3000 },
  COPY_CUT: { type: 'warning', duration: 8000 },
  COPY_ERROR: { type: 'error', duration: 5000 },

  // 데이터 변환
  CONVERT_ENCODE_FAILED: { type: 'warning', duration: 4000 },
  CONVERT_DECODE_FAILED: { type: 'warning', duration: 4000 },

  // 해시
  NO_FILE_SELECTED: { type: 'warning', duration: 4000 },
  HASH_CALCULATION_SUCCESS: { type: 'success', duration: 4000 },
  HASH_TIMEOUT: { type: 'error', duration: 10000 },
  HASH_ERROR: { type: 'error', duration: 10000 },
  HASH_CANCELLED: { type: 'info', duration: 4000 },

  // 청크
  CHUNK_READ_ERROR: { type: 'error', duration: 10000 },
  CHUNK_WORKER_ERROR: { type: 'error', duration: 10000 },

  // IP
  IP_FETCH_SUCCESS: { type: 'success', duration: 20000 },
  IP_COPIED: { type: 'info', duration: 3000 },
  IP_FETCH_ERROR: { type: 'error', duration: 10000 },

  // 위치 정보
  ADDRESS_FETCH_ERROR: { type: 'error', duration: 10000 },
  LEAFLET_MAP_LOAD_ERROR: { type: 'error', duration: 10000 },

  // 기타
  USER_CANCELLED: { type: 'info', duration: 4000 },
};

export const getToastDefaults = (code: string) => {
  return (
    TOAST_DEFAULTS[code] || { type: 'info' as MessageType, duration: 6000 }
  );
};
