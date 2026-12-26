import mitt from 'mitt';
import { WorkerStats } from './worker/index.worker.types';

export type ToastEvent = {
  code: string;
  message?: string;
  stats?: WorkerStats;
};

export type HexSelectionPreviewEvent = {
  start: number | null;
  end: number | null;
  cursor: number | null;
};

export type Events = {
  toast: ToastEvent;
  // 떠 있는 이 코드의 알림을 닫음 (알림 내역에는 남김), 알린 상황이 이미 풀렸을 때
  toastDismiss: { code: string };
  hashProgress: WorkerStats | null; // 해시 전용 채널 (null: 비움)
  analysisProgress: WorkerStats | null; // 검색 전용 채널 (null: 비움)
  hexSelectionPreview: HexSelectionPreviewEvent;
  hexSelectionUpdate: HexSelectionPreviewEvent;
  hexSelectionEnd: undefined;
  // 헥스 뷰어의 자리를 보여 줘야 함 (목록만 보고 있었으면 나란히)
  showHex: undefined;
  // 검색 칸을 보여 줘야 함 (오른쪽에서 다른 도구를 보고 있었으면 검색 탭으로)
  showSearch: undefined;
};

const eventBus = mitt<Events>();
export default eventBus;
