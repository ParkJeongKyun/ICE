/** 두세 글자만 보고 알아보는 형식 (다른 형식까지 의심하면, 앞부분을 글처럼 꾸민 사진이 분석에서 빠짐) */
const WEAK = new Set([
  'image/bmp', // BM
  'audio/mpeg', // ID3
  'application/x-shockwave-flash', // FWS, CWS
  'application/vnd.sqlite3', // SQLi
]);
/** 글인지 볼 때 읽는 앞부분 */
export const TYPE_HEAD = 512;

/**
 * 몇 글자만 보고 알아본 형식이 틀렸는지: BM, MZ, ID3로 시작하는 평범한 글
 * (그런 형식은 앞머리에 0 같은 제어 문자가 있음)
 */
export const isTextNotType = (head: Uint8Array, mimeType: string) =>
  (WEAK.has(mimeType) || isPeFile(mimeType, '')) &&
  head[0] < 0x80 &&
  head.every((b) =>
    b < 0x20 ? [9, 10, 12, 13, 0x1b].includes(b) : b !== 0x7f
  );

/**
 * Windows 실행 파일(PE)인지 판별 (분석 워커와 AI 에이전트 도구가 같은 기준을 씀)
 * core 엔진(h2non/filetype)은 PE를 application/vnd.microsoft.portable-executable로 반환
 * (application/x-executable은 ELF의 MIME이므로 PE로 보지 않음)
 */
export const isPeFile = (mimeType: string, extension: string): boolean =>
  mimeType === 'application/vnd.microsoft.portable-executable' ||
  mimeType === 'application/x-msdownload' ||
  ['exe', 'dll', 'sys', 'ocx'].includes(extension.toLowerCase());
