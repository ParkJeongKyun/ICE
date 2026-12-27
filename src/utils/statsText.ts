import type { WorkerStats } from '@/types/worker/index.worker.types';
import { formatBytes, formatSpeed, formatTime } from '@/utils/formatters';
import { shownName } from '@/utils/shownName';

/** 알림에 붙는 작업 정보 (파일, 걸린 시간, 속도, 처리한 크기), 파일 작업이 아니면 빈 글 */
export const statsText = (
  stats: WorkerStats | undefined,
  t: (key: `stats.${'fileName' | 'duration' | 'speed' | 'progress'}`) => string
) =>
  stats?.fileName
    ? [
        `${t('stats.fileName')}: ${shownName(stats.fileName)}`,
        `${t('stats.duration')}: ${formatTime(stats.durationSec)}`,
        // 너무 빨리 끝나 잴 수 없었으면 뺌 (0.00 MB/s로 보이지 않게)
        ...(stats.durationSec >= 0.05
          ? [`${t('stats.speed')}: ${formatSpeed(stats.speed)}`]
          : []),
        `${t('stats.progress')}: ${formatBytes(stats.processedBytes)} / ${formatBytes(stats.totalBytes)}`,
      ].join(' • ')
    : '';
