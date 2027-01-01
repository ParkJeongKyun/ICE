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
  if (at(4, 'ftyp')) {
    // HEIC·AVIF: 타일과 전체의 크기가 ispe 상자마다 있으므로 가장 큰 것
    let best: { width: number; height: number } | undefined;
    for (let i = 8; i + 16 <= b.length; i++)
      if (b[i] === 0x69 && at(i, 'ispe')) {
        const width = v.getUint32(i + 8);
        const height = v.getUint32(i + 12);
        if (!best || width * height > best.width * best.height)
          best = { width, height };
      }
    return best;
  }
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

/** TIFF 첫 쪽의 정보와 쪽수 */
export interface TiffInfo {
  width: number;
  height: number;
  compression: number;
  /** 첫 쪽의 내용이 모두 파일 안에 있음 (잘린 파일은 없는 곳이 검게 나옴) */
  complete: boolean;
  /** 보이는 것은 첫 쪽뿐이므로 알리려고 */
  pages: number;
}

/** TIFF가 아니거나 첫 쪽을 읽을 수 없으면 undefined */
export async function readTiff(file: Blob): Promise<TiffInfo | undefined> {
  const at = async (from: number, length: number) =>
    new DataView(await file.slice(from, from + length).arrayBuffer());
  const head = await at(0, 8);
  if (head.byteLength < 8) return undefined;
  const order = head.getUint16(0);
  const little = order === 0x4949;
  if ((!little && order !== 0x4d4d) || head.getUint16(2, little) !== 42)
    return undefined;

  const first = head.getUint32(4, little);
  const count = await at(first, 2);
  if (count.byteLength < 2) return undefined;
  const size = count.getUint16(0, little) * 12;
  const ifd = await at(first + 2, size);
  /** 태그의 값들 (2바이트와 4바이트 정수만) */
  const values = async (tag: number): Promise<number[]> => {
    for (let i = 0; i + 12 <= ifd.byteLength; i += 12) {
      if (ifd.getUint16(i, little) !== tag) continue;
      const wide = ifd.getUint16(i + 2, little) === 4;
      const n = Math.min(ifd.getUint32(i + 4, little), 1_000_000);
      const bytes = n * (wide ? 4 : 2);
      const data =
        bytes <= 4
          ? new DataView(ifd.buffer, i + 8, 4)
          : await at(ifd.getUint32(i + 8, little), bytes);
      const out: number[] = [];
      for (let k = 0; k + (wide ? 4 : 2) <= data.byteLength && out.length < n; )
        if (wide) {
          out.push(data.getUint32(k, little));
          k += 4;
        } else {
          out.push(data.getUint16(k, little));
          k += 2;
        }
      return out;
    }
    return [];
  };
  const [[width = 0], [height = 0], [compression = 1]] = await Promise.all(
    [256, 257, 259].map(values)
  );
  // 줄 묶음이나 타일의 자리와 크기
  const strips = await values(273);
  const [offsets, lengths] = strips.length
    ? [strips, await values(279)]
    : await Promise.all([324, 325].map(values));
  const complete =
    ifd.byteLength === size &&
    offsets.length > 0 &&
    offsets.every((from, i) => from + (lengths[i] ?? 0) <= file.size);

  // 서로를 가리켜 끝나지 않는 것도 멈추게
  const seen = new Set<number>([first]);
  let next = await at(first + 2 + size, 4);
  while (next.byteLength === 4 && seen.size < 10_000) {
    const page = next.getUint32(0, little);
    if (!page || seen.has(page)) break;
    const n = await at(page, 2);
    if (n.byteLength < 2) break;
    seen.add(page);
    next = await at(page + 2 + n.getUint16(0, little) * 12, 4);
  }
  return { width, height, compression, complete, pages: seen.size };
}

/** 풀기 전에 알아낸 크기와, TIFF면 그 정보 */
export async function inspectPicture(file: Blob) {
  const head = new Uint8Array(await file.slice(0, PICTURE_HEAD).arrayBuffer());
  const tiff = await readTiff(file);
  const size = tiff ?? pictureSize(head);
  return {
    head,
    tiff,
    large: !!size && size.width * size.height > MAX_PIXELS,
  };
}
