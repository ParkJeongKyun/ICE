/** 이미지 안의 사진·그림 찾기 (갤러리) */
import type { DiskEntry } from '@/types/worker/analysis.worker.types';

const EXTENSION =
  /\.(jpe?g|jpe|jfif|png|gif|bmp|dib|webp|hei[cf]|avif|tiff?)$/i;
/** 내용으로 알아낸 형식 (workers/disk/content) */
const CONTENT = new Set(['jpg', 'png', 'gif', 'bmp', 'webp', 'heic', 'tif']);

/** 사진·그림의 확장자이거나, 내용을 확인했는데 그림이면 (확장자를 바꿔 숨긴 것도) */
export const isPicture = (e: Pick<DiskEntry, 'name' | 'dir' | 'content'>) =>
  !e.dir && (EXTENSION.test(e.name) || CONTENT.has(e.content ?? ''));

/** 브라우저가 풀거나 (HEIC, TIFF는) 바꿔서 볼 수 있는 형식 */
const VIEWABLE = new Set(
  'jpeg png gif webp bmp avif heic heif tiff x-icon vnd.microsoft.icon'
    .split(' ')
    .map((name) => `image/${name}`)
);
export const isViewable = (mimeType?: string) => VIEWABLE.has(mimeType ?? '');

/** 이보다 화소가 많으면 묻지 않고는 풀지 않음 (1억 화소를 풀면 메모리 400MB) */
export const MAX_PIXELS = 100_000_000;
/** 크기를 알아내려고 읽는 앞부분 (JPEG의 크기는 EXIF 뒤에 있음) */
export const PICTURE_HEAD = 256 * 1024;

/**
 * 머리에 적힌 가로×세로 (모르면 undefined)
 * 작은 파일이 아주 큰 그림이라고 적어 메모리를 다 쓰게 하지 못하도록, 풀기 전에 봄
 */
export function pictureSize(
  b: Uint8Array
): { width: number; height: number } | undefined {
  const v = new DataView(b.buffer, b.byteOffset, b.length);
  const at = (from: number, text: string) =>
    b.length >= from + text.length &&
    [...text].every((c, i) => b[from + i] === c.charCodeAt(0));
  if (at(1, 'PNG') && b.length >= 24)
    return { width: v.getUint32(16), height: v.getUint32(20) };
  if (at(0, 'GIF8') && b.length >= 10)
    return { width: v.getUint16(6, true), height: v.getUint16(8, true) };
  if (at(0, 'BM') && b.length >= 26)
    return v.getUint32(14, true) === 12
      ? { width: v.getUint16(18, true), height: v.getUint16(20, true) }
      : {
          width: Math.abs(v.getInt32(18, true)),
          height: Math.abs(v.getInt32(22, true)),
        };
  if (at(8, 'WEBPVP8X') && b.length >= 30)
    return {
      width: 1 + (v.getUint32(24, true) & 0xffffff),
      height: 1 + (v.getUint32(26, true) >>> 8),
    };
  if (b[0] === 0xff && b[1] === 0xd8)
    for (let i = 2; i + 9 <= b.length; ) {
      if (b[i] !== 0xff) return undefined;
      const marker = b[i + 1];
      if (marker === 0xff) i++;
      // SOF0~SOF15 (DHT, JPG, DAC는 아님)
      else if (
        marker >= 0xc0 &&
        marker <= 0xcf &&
        ![4, 8, 12].includes(marker & 15)
      )
        return { width: v.getUint16(i + 7), height: v.getUint16(i + 5) };
      else if (marker === 1 || (marker >= 0xd0 && marker <= 0xd8)) i += 2;
      else i += 2 + v.getUint16(i + 2);
    }
  return undefined;
}

/** TIFF의 쪽수 (보이는 것은 첫 쪽뿐이므로 알리려고), TIFF가 아니거나 모르면 1 */
export async function tiffPages(file: Blob): Promise<number> {
  const at = async (from: number, length: number) =>
    new DataView(await file.slice(from, from + length).arrayBuffer());
  const head = await at(0, 8);
  if (head.byteLength < 8) return 1;
  const order = head.getUint16(0);
  const little = order === 0x4949;
  if ((!little && order !== 0x4d4d) || head.getUint16(2, little) !== 42)
    return 1;
  // 서로를 가리켜 끝나지 않는 것도 멈추게
  const seen = new Set<number>();
  let next = head.getUint32(4, little);
  while (next && !seen.has(next) && seen.size < 10_000) {
    const count = await at(next, 2);
    if (count.byteLength < 2) break;
    seen.add(next);
    const link = await at(next + 2 + count.getUint16(0, little) * 12, 4);
    next = link.byteLength === 4 ? link.getUint32(0, little) : 0;
  }
  return Math.max(1, seen.size);
}
