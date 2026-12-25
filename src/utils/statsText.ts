import type { WorkerStats } from '@/types/worker/index.worker.types';
import { formatBytes, formatSpeed, formatTime } from '@/utils/formatters';

/** 알림에 붙는 작업 정보 (파일, 걸린 시간, 속도, 처리한 크기), 파일 작업이 아니면 빈 글 */
export const statsText = (
  stats: WorkerStats | undefined,
  t: (key: `stats.${'fileName' | 'duration' | 'speed' | 'progress'}`) => string
) =>
  stats?.fileName
    ? [
        `${t('stats.fileName')}: ${stats.fileName}`,
        `${t('stats.duration')}: ${formatTime(stats.durationSec)}`,
        `${t('stats.speed')}: ${formatSpeed(stats.speed)}`,
        `${t('stats.progress')}: ${formatBytes(stats.processedBytes)} / ${formatBytes(stats.totalBytes)}`,
      ].join(' • ')
    : '';
