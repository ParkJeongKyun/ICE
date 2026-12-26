import { useEffect, useState } from 'react';
import eventBus from '@/types/eventBus';
import type { WorkProgress } from '@/types/worker/index.worker.types';

/** 해시와 분석·검색의 진행률을 합쳐 백분율로 (화면을 그릴 때 한 번만 갱신) */
export const useProgress = () => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let hash: WorkProgress | null = null;
    let analysis: WorkProgress | null = null;
    let frame = 0;
    // 값은 그릴 때 계산: 100%와 끝남이 함께 와도 마지막 것이 남게
    const update = () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        const total = (hash?.total ?? 0) + (analysis?.total ?? 0);
        const done = (hash?.done ?? 0) + (analysis?.done ?? 0);
        setProgress(total > 0 ? Math.floor((done / total) * 100) : 0);
      });
    };
    const onHash = (now: WorkProgress | null) => {
      hash = now;
      update();
    };
    const onAnalysis = (now: WorkProgress | null) => {
      analysis = now;
      update();
    };
    eventBus.on('hashProgress', onHash);
    eventBus.on('analysisProgress', onAnalysis);
    return () => {
      eventBus.off('hashProgress', onHash);
      eventBus.off('analysisProgress', onAnalysis);
      cancelAnimationFrame(frame);
    };
  }, []);

  return progress;
};
