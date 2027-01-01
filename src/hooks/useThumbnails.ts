import { useEffect, useState } from 'react';
import { ThumbnailLoader } from '@/utils/thumbnails';

/** 갤러리를 보는 동안만 썸네일을 만듦 (source가 바뀌면 앞의 것은 버림) */
export function useThumbnails(source: string | null) {
  const [loader, setLoader] = useState<ThumbnailLoader | null>(null);
  useEffect(() => {
    if (source === null) return;
    const made = new ThumbnailLoader(
      () =>
        new Worker(new URL('../workers/thumbnail.worker.ts', import.meta.url))
    );
    setLoader(made);
    return () => {
      made.close();
      setLoader(null);
    };
  }, [source]);
  return loader;
}
