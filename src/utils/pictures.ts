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
/** 크기를 알아내려고 읽는 앞부분 (HEIC의 크기는 뒤쪽에 있을 수 있음) */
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
  // (머리가 덮인 파일의 엉뚱한 값을 크기로 여기지 않게, 머리의 모양도 봄)
  if (at(1, 'PNG') && at(12, 'IHDR') && b.length >= 24)
    return { width: v.getUint32(16), height: v.getUint32(20) };
  if (at(0, 'GIF8') && b.length >= 10)
    return { width: v.getUint16(6, true), height: v.getUint16(8, true) };
  if (at(0, 'BM') && b.length >= 26 && v.getUint32(14, true) <= 124)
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
  if (at(12, 'VP8 ') && b.length >= 30)
    return {
      width: v.getUint16(26, true) & 0x3fff,
      height: v.getUint16(28, true) & 0x3fff,
    };
  if (at(12, 'VP8L') && b.length >= 25) {
    const bits = v.getUint32(21, true);
    return { width: 1 + (bits & 0x3fff), height: 1 + ((bits >>> 14) & 0x3fff) };
  }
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
  return undefined;
}

/** JPEG의 마디를 이만큼까지만 따라감 (조작된 파일로 끝없이 읽지 않게) */
const MAX_SEGMENTS = 20_000;
const WINDOW = 64 * 1024;
/**
 * JPEG의 크기와, 그림의 내용이 시작하는 곳(SOS)
 * ended: 내용이 나오기 전에 파일이 끝남 (구조를 모르면 아무것도 없음)
 */
export async function readJpeg(file: Blob) {
  const out: {
    size?: { width: number; height: number };
    scan?: number;
    ended?: boolean;
  } = {};
  // 조금씩 여러 번 읽으면 느리므로 덩어리로 읽어 둠
  let from = 0;
  let b = new Uint8Array();
  const need = async (pos: number, length: number) => {
    if (pos < from || pos + length > from + b.length) {
      from = pos;
      b = new Uint8Array(await file.slice(pos, pos + WINDOW).arrayBuffer());
    }
    return b.length - (pos - from) >= length;
  };
  let pos = 2;
  for (let n = 0; n < MAX_SEGMENTS; n++) {
    // 표시 앞을 채운 FF들
    for (;;) {
      if (!(await need(pos, 2))) return { ...out, ended: true };
      if (b[pos - from] !== 0xff) return out;
      let i = pos - from + 1;
      while (b[i] === 0xff) i++;
      pos = from + i - 1;
      if (i < b.length) break;
    }
    const marker = b[pos - from + 1];
    if (marker === 0xda) return { ...out, scan: pos };
    if (marker === 0xd9) return out;
    if (marker === 1 || (marker >= 0xd0 && marker <= 0xd8)) {
      pos += 2;
      continue;
    }
    if (!(await need(pos, 4))) return { ...out, ended: true };
    const at = pos - from;
    const length = b[at + 2] * 256 + b[at + 3];
    if (length < 2) return out;
    // SOF0~SOF15 (DHT, JPG, DAC는 아님)
    if (marker >= 0xc0 && marker <= 0xcf && ![4, 8, 12].includes(marker & 15)) {
      if (!(await need(pos, 9))) return { ...out, ended: true };
      const k = pos - from;
      out.size ??= {
        width: b[k + 7] * 256 + b[k + 8],
        height: b[k + 5] * 256 + b[k + 6],
      };
    }
    pos += 2 + length;
  }
  return out;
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
  /** 적힌 값들이 모두 있는지 */
  let whole = true;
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
      if (out.length < n) whole = false;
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
    whole &&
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

const SCAN = 4 * 1024 * 1024;
const TAIL = 64 * 1024;
/** from부터 이 바이트들이 나오는지 (보통 끝에 있으므로 끝부터 봄) */
async function hasBytes(file: Blob, from: number, bytes: number[]) {
  const within = async (start: number, end: number) => {
    const b = new Uint8Array(await file.slice(start, end).arrayBuffer());
    for (let i = b.indexOf(bytes[0]); i >= 0; i = b.indexOf(bytes[0], i + 1))
      if (bytes.every((v, k) => b[i + k] === v)) return true;
    return false;
  };
  const tail = Math.max(from, file.size - TAIL);
  if (await within(tail, file.size)) return true;
  // 뒤에 다른 데이터가 붙은 사진(움직이는 사진 등)은 앞쪽에 있음
  for (let at = from; at < tail; at += SCAN)
    if (await within(at, Math.min(at + SCAN + bytes.length, file.size)))
      return true;
  return false;
}

/**
 * 끝을 알리는 표시가 없는지: 잘렸거나 일부만 복구된 사진
 * (브라우저는 잘린 사진도 있는 데까지 보이고 나머지를 채우므로 따로 알려야 함)
 * JPEG, PNG, WebP, GIF, 압축하지 않은 BMP만 알 수 있고, 나머지는 거짓
 */
export async function lacksEnd(file: Blob): Promise<boolean> {
  const at = async (from: number, length: number) =>
    new Uint8Array(await file.slice(from, from + length).arrayBuffer());
  const b = await at(0, 12);
  const text = String.fromCharCode(...b);
  if (text.startsWith('\x89PNG'))
    return !(await hasBytes(file, 8, [0x49, 0x45, 0x4e, 0x44, 0xae, 0x42]));
  if (text.startsWith('RIFF') && text.endsWith('WEBP'))
    return new DataView(b.buffer).getUint32(4, true) + 8 > file.size;
  if (text.startsWith('GIF8')) return gifLacksEnd(file);
  if (text.startsWith('BM')) return bmpLacksEnd(await at(0, 34), file.size);
  if (!text.startsWith('\xff\xd8')) return false;
  // EXIF 썸네일에도 끝 표시가 있으므로, 그림의 내용이 시작하는 곳(SOS)부터 찾음
  // (그림의 내용에서는 FF 다음에 D9가 올 수 없음), 모르는 구조면 있다 없다 하지 않음
  const { scan, ended } = await readJpeg(file);
  return scan === undefined
    ? !!ended
    : !(await hasBytes(file, scan, [0xff, 0xd9]));
}

/** 잘렸거나(cut) 중간이 손상됨(damaged) */
export type PictureFault = 'cut' | 'damaged';
/**
 * 보이기는 해도 온전하지 않은 그림인지
 * <img>는 손상된 그림도 풀 수 있는 데까지만 보이고 알려 주지 않으므로, 끝까지 풀리는지 따로 봄
 */
export async function pictureFault(
  file: Blob
): Promise<PictureFault | undefined> {
  if (await lacksEnd(file)) return 'cut';
  const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const text = String.fromCharCode(...head);
  if (!/^(\xff\xd8\xff|\x89PNG|GIF8|BM|RIFF....WEBP)/s.test(text))
    return undefined;
  try {
    (await createImageBitmap(file)).close();
    return undefined;
  } catch {
    return 'damaged';
  }
}

/** GIF: 토막들을 따라가다 끝 표시(3B) 전에 파일이 끝남 */
async function gifLacksEnd(file: Blob) {
  // 통째로 읽으므로 아주 큰 것은 확인하지 않음
  if (file.size > 200 * 1024 * 1024) return false;
  const b = new Uint8Array(await file.arrayBuffer());
  const colors = (flags: number) => (flags & 0x80 ? 3 << ((flags & 7) + 1) : 0);
  /** 길이가 적힌 토막들을 건너뜀 (길이 0에서 끝) */
  const skip = (from: number) => {
    let i = from;
    while (b[i]) i += 1 + b[i];
    return i + 1;
  };
  let i = 13 + colors(b[10]);
  while (i < b.length) {
    if (b[i] === 0x3b) return false;
    if (b[i] === 0x21) i = skip(i + 2);
    else if (b[i] === 0x2c) i = skip(i + 11 + colors(b[i + 9]));
    else return false; // 모르는 구조
  }
  return true;
}

/** 압축하지 않은 BMP: 적힌 크기만큼의 내용이 없음 */
function bmpLacksEnd(b: Uint8Array, size: number) {
  const v = new DataView(b.buffer);
  const known = b.length === 34 && [40, 52, 56, 108, 124];
  if (!known || !known.includes(v.getUint32(14, true))) return false;
  if (![0, 3].includes(v.getUint32(30, true))) return false;
  const row =
    Math.ceil((v.getInt32(18, true) * v.getUint16(28, true)) / 32) * 4;
  const end = v.getUint32(10, true) + row * Math.abs(v.getInt32(22, true));
  // 마지막 줄의 채움 바이트(3까지)를 빼고 저장하는 프로그램이 있음
  return end > size + 3;
}

/** 풀기 전에 알아낸 크기와, TIFF면 그 정보 */
export async function inspectPicture(file: Blob) {
  const head = new Uint8Array(await file.slice(0, PICTURE_HEAD).arrayBuffer());
  const tiff = await readTiff(file);
  const size =
    tiff ??
    (head[0] === 0xff && head[1] === 0xd8
      ? (await readJpeg(file)).size
      : pictureSize(head));
  return {
    head,
    tiff,
    large: !!size && size.width * size.height > MAX_PIXELS,
  };
}
