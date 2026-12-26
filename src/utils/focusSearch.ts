import { flushSync } from 'react-dom';
import { SEARCH_INPUT_ID } from '@/constants/ids';
import eventBus from '@/types/eventBus';

/** Ctrl+F: 보이는 만큼만 그리는 뷰어라 브라우저의 찾기로는 찾을 수 없음 → 검색 칸으로 */
export function focusSearch() {
  const input = document.getElementById(SEARCH_INPUT_ID);
  if (!(input instanceof HTMLInputElement)) return false;
  // 가려진 칸에는 초점을 줄 수 없으므로 먼저 보이게
  flushSync(() => eventBus.emit('showSearch'));
  input.focus();
  input.select();
  return true;
}
