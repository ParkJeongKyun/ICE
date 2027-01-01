/**
 * 썸네일 유틸
 * 메인 스레드에서 모든 포맷의 썸네일 생성
 */

import { inspectPicture, readTiff } from './pictures';

// ============================================================================
// 상수 및 유틸 함수
// ============================================================================

const MAX_THUMBNAIL_SIZE = 512;
/** WebP를 만들지 못하는 브라우저(사파리)는 PNG로 만듦: 둘 다 투명한 곳과 누락된 곳이 검게 되지 않음 */
const SMALL = ['image/webp', 0.8] as const;

/**
 * 썸네일 크기 계산 (비율 유지)
 */
function calculateThumbnailSize(
  originalWidth: number,
  originalHeight: number,
  maxSize: number = MAX_THUMBNAIL_SIZE
): { width: number; height: number } {
  let width = originalWidth;
  let height = originalHeight;

  if (width > height) {
    if (width > maxSize) {
      height = Math.round((height * maxSize) / width);
      width = maxSize;
    }
  } else {
    if (height > maxSize) {
      width = Math.round((width * maxSize) / height);
      height = maxSize;
    }
  }

  return { width, height };
}

// ============================================================================
// 썸네일 생성 함수
// ============================================================================

/**
 * 메인 스레드에서 썸네일 생성 (모든 포맷)
 * Worker에서는 메모리 제약이 있어 큰 파일 처리 불가
 * @param file - 원본 이미지 파일
 * @param mimeType - MIME 타입
 * @returns base64 Data URL 또는 null
 */
export async function generateThumbnailInMainThread(
  file: File,
  mimeType: string
): Promise<string | null> {
  const mime = mimeType.toLowerCase();
  try {
    // 아주 큰 그림은 묻지 않고 풀지 않음 (미리 보기 탭에서 고르면 보임)
    if ((await inspectPicture(file)).large) return null;

    // HEIC/HEIF 처리
    if (mime === 'image/heic' || mime === 'image/heif') {
      return await generateHeicThumbnail(file);
    }

    // TIFF 처리
    if (mime === 'image/tiff' || mime === 'image/tif') {
      return await generateTiffThumbnail(file);
    }

    // 표준 포맷 (JPEG, PNG, WEBP, SVG 등)
    return await generateStandardThumbnail(file);
  } catch (error) {
    console.error('[thumbnail] Thumbnail generation failed:', error);
    return null;
  }
}

/** HEIC를 JPEG로 (원래 크기) */
async function heicToJpeg(file: File): Promise<Blob> {
  // 동적 import로 heic2any 로드 (번들 크기 최적화)
  const heic2any = (await import('heic2any')).default;
  const converted = await heic2any({
    blob: file,
    toType: 'image/jpeg',
    quality: 0.8,
  });
  // 여러 장이면 첫 장
  return Array.isArray(converted) ? converted[0] : converted;
}

/** UTIF가 풀 수 있는 압축: 없음, 팩스(G3, G4), LZW, JPEG, Deflate, PackBits, ThunderScan */
const TIFF_COMPRESSIONS = [1, 3, 4, 5, 6, 7, 8, 32773, 32809];
/**
 * UTIF가 첫 쪽의 그림만 읽게 함
 * 조작된 파일(자기를 가리키는 쪽, 수십억 개라고 적은 값)을 따라가다 메모리를 다 쓰지 않도록,
 * 다음 쪽과 쓰지 않는 하위 정보(하위 IFD, EXIF, 제조사 정보), 파일보다 큰 값을 지움
 */
function firstPage(buffer: ArrayBuffer) {
  const v = new DataView(buffer);
  const little = v.getUint16(0) === 0x4949;
  const ifd = v.getUint32(4, little);
  const count = v.getUint16(ifd, little);
  for (let i = 0; i < count; i++) {
    const at = ifd + 2 + i * 12;
    if (
      [330, 34665, 37500, 50740].includes(v.getUint16(at, little)) ||
      v.getUint32(at + 4, little) > buffer.byteLength
    )
      new Uint8Array(buffer, at, 8).fill(0);
  }
  v.setUint32(ifd + 2 + count * 12, 0, little);
  return buffer;
}
/** TIFF의 첫 쪽을 그림으로 (원래 크기) */
async function drawTiff(file: File) {
  // 모르는 압축이거나 내용이 잘렸으면 UTIF는 오류 없이 검은 그림을 줌
  const info = await readTiff(file);
  if (!info?.complete || !TIFF_COMPRESSIONS.includes(info.compression))
    throw new Error('unsupported or damaged TIFF');
  const utifModule = await import('utif');
  const utif = utifModule.default || utifModule;
  const arrayBuffer = firstPage(await file.arrayBuffer());
  const images = utif.decode(arrayBuffer);
  const first = images[0];
  utif.decodeImage(arrayBuffer, first);
  const canvas = document.createElement('canvas');
  canvas.width = first.width;
  canvas.height = first.height;
  const ctx = canvas.getContext('2d')!;
  const imageData = ctx.createImageData(first.width, first.height);
  // 색의 배치(RGB, 회색, 팔레트, 16비트 등)를 풀어서
  imageData.data.set(utif.toRGBA8(first));
  ctx.putImageData(imageData, 0, 0);
  return canvas;
}

/** 브라우저가 풀지 못하는 그림을 볼 수 있는 것으로 (원래 크기), 바꿀 수 없는 형식이면 null */
export async function toViewable(
  file: File,
  mimeType: string
): Promise<Blob | null> {
  if (/^image\/hei[cf]$/.test(mimeType)) return heicToJpeg(file);
  if (mimeType !== 'image/tiff') return null;
  return canvasToBlob(await drawTiff(file), 'image/png', 1);
}

/**
 * HEIC/HEIF 썸네일 생성
 */
async function generateHeicThumbnail(file: File): Promise<string | null> {
  try {
    return await generateThumbnailFromBlob(await heicToJpeg(file));
  } catch (error) {
    console.error('[thumbnail] HEIC thumbnail generation failed:', error);
  }
  return null;
}

/**
 * TIFF 썸네일 생성
 */
async function generateTiffThumbnail(file: File): Promise<string | null> {
  try {
    const canvas = await drawTiff(file);
    const { width, height } = calculateThumbnailSize(
      canvas.width,
      canvas.height
    );
    const thumbCanvas = document.createElement('canvas');
    thumbCanvas.width = width;
    thumbCanvas.height = height;
    const thumbCtx = thumbCanvas.getContext('2d');
    if (thumbCtx) {
      thumbCtx.imageSmoothingEnabled = true;
      thumbCtx.imageSmoothingQuality = 'high';
      thumbCtx.drawImage(canvas, 0, 0, width, height);
      return await blobToDataUrl(await canvasToBlob(thumbCanvas, ...SMALL));
    }
  } catch (error) {
    console.error('[thumbnail] TIFF thumbnail generation failed:', error);
  }
  return null;
}

/**
 * 표준 이미지 포맷 썸네일 생성 (JPEG, PNG, WEBP, TIFF 등)
 */
async function generateStandardThumbnail(file: File): Promise<string | null> {
  try {
    return await generateThumbnailFromBlob(file);
  } catch (error) {
    console.error('[thumbnail] Standard thumbnail generation failed:', error);
    return null;
  }
}

/**
 * Blob으로부터 썸네일 생성 (공통 로직)
 * 업계 표준: EXIF → Canvas 폴백, 큰 이미지는 다운샘플링
 */
async function generateThumbnailFromBlob(blob: Blob): Promise<string | null> {
  const imageUrl = URL.createObjectURL(blob);

  try {
    // 1️⃣ 이미지 로드 (타임아웃 3초)
    const img = await loadImageWithTimeout(imageUrl, 3000);

    const { width, height } = calculateThumbnailSize(img.width, img.height);

    // 이미 충분히 작으면 그대로
    if (img.width <= width && img.height <= height) {
      return await blobToDataUrl(blob);
    }

    // 5️⃣ Canvas 리사이징 (메모리 효율적)
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      throw new Error('Failed to get 2D context');
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, width, height);

    const thumbBlob = await canvasToBlob(canvas, ...SMALL);

    return await blobToDataUrl(thumbBlob);
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

/**
 * 타임아웃이 있는 이미지 로드
 */
function loadImageWithTimeout(
  imageUrl: string,
  timeout: number = 3000
): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const timeoutId = setTimeout(
      () => reject(new Error('Image load timeout')),
      timeout
    );

    img.onload = () => {
      clearTimeout(timeoutId);
      resolve(img);
    };

    img.onerror = () => {
      clearTimeout(timeoutId);
      reject(new Error('Image load failed'));
    };

    img.src = imageUrl;
  });
}

/**
 * Blob을 Data URL로 변환
 */
async function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/**
 * Canvas를 Blob으로 변환 (메인 스레드용)
 */
function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Canvas to Blob conversion failed'));
        }
      },
      type,
      quality
    );
  });
}
