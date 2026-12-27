/**
 * 손잡이를 누른 뒤 놓을 때까지 창 전체에서 끌기를 따라감 (손잡이 밖으로 나가도)
 * onEnd는 실제로 끌었을 때만 (누르기만 하면 바뀐 것이 없으므로), 돌려준 함수로 중간에 그만둠
 */
export function trackDrag(
  onMove: (e: PointerEvent) => void,
  onEnd: () => void
) {
  let moved = false;
  // 빠르게 끌고 떼면 크로미엄(안드로이드, 리눅스)이 스크롤이 이어지는 줄 알고 다음 누름을 한 번 무시함
  const noScroll = (e: TouchEvent) => {
    if (e.cancelable) e.preventDefault();
  };
  const move = (e: PointerEvent) => {
    moved = true;
    onMove(e);
  };
  const stop = () => {
    window.removeEventListener('touchmove', noScroll);
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', end);
    window.removeEventListener('pointercancel', end);
  };
  const end = () => {
    stop();
    if (moved) onEnd();
  };
  window.addEventListener('touchmove', noScroll, { passive: false });
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', end);
  return stop;
}
