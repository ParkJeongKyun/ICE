/// <reference lib="webworker" />
/** 갤러리의 썸네일: 실제 그림을 풀어 줄임 (EXIF에 든 썸네일은 실제 사진과 다를 수 있어 쓰지 않음) */
import { inspectPicture, lacksEnd } from '@/utils/pictures';
import { detectContent, CONTENT_HEAD } from './disk/content';

declare const self: DedicatedWorkerGlobalScope;

export interface ThumbnailAnswer {
  blob?: Blob;
  /** large: 너무 커서 풀지 않음, format: 브라우저가 풀지 못함 (내용의 형식도 함께) */
  problem?: 'large' | 'format';
  content?: string;
  /** 끝 표시가 없음 (잘린 사진일 수 있음) */
  cut?: boolean;
}

/** 긴 변 (고해상도 화면에서도 흐리지 않게 칸의 두 배쯤) */
const EDGE = 240;

async function shrink(file: Blob): Promise<ThumbnailAnswer> {
  const { head, tiff, large } = await inspectPicture(file);
  const content = detectContent(head.subarray(0, CONTENT_HEAD));
  if (large) return { problem: 'large', content };
  // 잘린 TIFF는 없는 곳이 검게 나오므로 온전한 사진처럼 보이지 않게
  if (tiff && !tiff.complete) return { problem: 'format' };
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return { problem: 'format', content, cut: await lacksEnd(file) };
  }
  const scale = Math.min(1, EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = new OffscreenCanvas(
    Math.max(1, Math.round(bitmap.width * scale)),
    Math.max(1, Math.round(bitmap.height * scale))
  );
  const context = canvas.getContext('2d')!;
  context.imageSmoothingQuality = 'high';
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return {
    // 투명한 곳이 검게 되지 않게 PNG로
    blob: await canvas.convertToBlob({ type: 'image/png' }),
    content,
    cut: await lacksEnd(file),
  };
}

self.onmessage = async ({ data }: MessageEvent<{ file: Blob }>) => {
  const answer = await shrink(data.file).catch(
    (): ThumbnailAnswer => ({ problem: 'format' })
  );
  self.postMessage(answer);
};
