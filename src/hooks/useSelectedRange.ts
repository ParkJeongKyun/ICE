import { useSelection } from '@/contexts/TabDataContext/TabDataContext';

/** 헥스 뷰어에서 고른 범위 (없거나 고르는 중이면 null) */
export function useSelectedRange() {
  const { start, end, isDragging } = useSelection().activeSelectionState;
  if (start === null || end === null || start < 0 || end < 0 || isDragging)
    return null;
  return { offset: Math.min(start, end), length: Math.abs(end - start) + 1 };
}
