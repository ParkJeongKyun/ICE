import eventBus from '@/types/eventBus';

/** 클립보드에 복사하고 알림 (브라우저가 막으면 복사했다고 하지 않음) */
export async function copyText(text: string, code = 'COPY_SUCCESS') {
  try {
    await navigator.clipboard.writeText(text);
    eventBus.emit('toast', { code });
  } catch (error) {
    console.error('Copy failed:', error);
    eventBus.emit('toast', { code: 'COPY_ERROR' });
  }
}
