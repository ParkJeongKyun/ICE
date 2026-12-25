import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import type { NumberBase } from '@/components/HexViewer/hexViewerConstants';

dayjs.extend(utc);

/** 날짜 형식 (설정) */
export type DateFormat = 'ISO' | 'US' | 'KO';
/** 시각을 보여 줄 시간대 (local: 브라우저 시간대) */
export type TimeZoneMode = 'local' | 'utc';

/**
 * 숫자와 단위를 포맷하는 헬퍼 함수들
 */

export const formatOffset = (
  offset: number,
  numberBase: NumberBase
): string => {
  const radix = getRadix(numberBase);
  const prefix = getOffsetPrefix(numberBase);
  const formatted = `${prefix}${offset.toString(radix).toUpperCase()}`;
  return numberBase === 'decimal' ? `${offset}` : `${offset}(${formatted})`;
};

/** 가장 큰 오프셋까지 나란히 보이는 자릿수 (적어도 8자리) */
export const offsetDigits = (fileSize: number, numberBase: NumberBase) =>
  Math.max(8, Math.max(0, fileSize - 1).toString(getRadix(numberBase)).length);

/** 정한 진법으로만 짧게 (목록처럼 좁은 곳: 0x1A2B) */
export const shortOffset = (offset: number, numberBase: NumberBase) =>
  (numberBase === 'decimal' ? '' : getOffsetPrefix(numberBase)) +
  offset.toString(getRadix(numberBase)).toUpperCase();

export const getRadix = (numberBase: NumberBase): number => {
  switch (numberBase) {
    case 'binary':
      return 2;
    case 'octal':
      return 8;
    case 'decimal':
      return 10;
    case 'hexadecimal':
      return 16;
    default:
      return 16;
  }
};

/** 진법을 바꾸는 단추에 보이는 글자 (10진수는 De) */
export const getOffsetPrefix = (numberBase: NumberBase): string => {
  switch (numberBase) {
    case 'binary':
      return '0b';
    case 'octal':
      return '0o';
    case 'decimal':
      return 'De';
    case 'hexadecimal':
      return '0x';
    default:
      return '0x';
  }
};

export const formatBytes = (bytes: number, decimals = 2): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

export const formatSpeed = (mbps: number, decimals = 2): string => {
  return `${mbps.toFixed(decimals)} MB/s`;
};

export const formatTime = (seconds: number, decimals = 2): string => {
  return `${seconds.toFixed(decimals)}s`;
};

// Byte 포매터
export const getBytes = (bytes: number): string =>
  bytes === 0
    ? '0 B'
    : `${formatBytes(bytes)} (${bytes.toLocaleString()} Byte)`;

// 날짜 포맷 패턴 매핑
const getDateFormat = (format: DateFormat): string => {
  switch (format) {
    case 'ISO':
      return 'YYYY-MM-DD HH:mm:ss';
    case 'US':
      return 'MM/DD/YYYY HH:mm:ss';
    case 'KO':
      return 'YYYY년 MM월 DD일 HH:mm:ss';
    default:
      return 'YYYY-MM-DD HH:mm:ss';
  }
};

// 날짜 포매터 (시간대를 붙이지 않음: EXIF·FAT·DOS처럼 시간대가 없는 시각과 앱 알림 시각)
export const getDate = (
  dateStr: string | number | Date,
  format: DateFormat = 'ISO'
): string => {
  const formattedDate = dayjs(dateStr);
  if (formattedDate.isValid()) {
    return formattedDate.format(getDateFormat(format));
  } else {
    return '';
  }
};

/** Date가 나타낼 수 있는 가장 먼 시각 (넘으면 toISOString이 예외를 냄) */
export const MAX_DATE = 8.64e15;

/**
 * 시간대를 아는 시각(NTFS, FILETIME, time_t 등)을 고른 시간대로, UTC와의 차이를 붙여 표시
 * (예: 2026-03-17 18:05:07 +09:00)
 * 표준시가 없던 옛날은 차이가 분 단위로 떨어지지 않아(서울 1601년은 +08:27:52) 시각과 표시가 어긋나므로 UTC로
 */
export const getZonedDate = (
  date: string | number | Date,
  format: DateFormat = 'ISO',
  timeZone: TimeZoneMode = 'local'
): string => {
  const local = dayjs(date);
  const useUtc =
    timeZone === 'utc' || local.toDate().getTimezoneOffset() % 15 !== 0;
  const value = useUtc ? local.utc() : local;
  return value.isValid() ? value.format(`${getDateFormat(format)} Z`) : '';
};

/** UTC 칸에 담아 둔 시간대 없는 시각을 적힌 그대로 표시 (브라우저 시간대로 옮기지 않음) */
export const getUtcWallDate = (
  date: number | Date,
  format: DateFormat = 'ISO'
): string => {
  const value = dayjs(date).utc();
  return value.isValid() ? value.format(getDateFormat(format)) : '';
};

/**
 * EXIF 시각("2026:03:17 09:05:06")을 고른 모양으로, 시각이 아니거나 없는 날이면 빈 글
 * 시간대가 없는 값이라 UTC로만 다룸 (서머타임이 시작하는 날에 바뀌지 않게)
 */
export const getExifDate = (raw: string, format: DateFormat = 'ISO') => {
  const m =
    /^(\d{4})[:-](\d{2})[:-](\d{2})(?:[ T]+(\d{2}):(\d{2}):(\d{2}))?\s*\0*$/.exec(
      raw
    );
  if (!m) return '';
  const wall = `${m[1]}-${m[2]}-${m[3]}T${m[4] ?? '00'}:${m[5] ?? '00'}:${m[6] ?? '00'}`;
  const date = new Date(`${wall}Z`);
  // 2월 31일처럼 없는 날은 다음 달로 넘어가므로 그대로인지 확인
  return !isNaN(date.getTime()) && date.toISOString().startsWith(wall)
    ? getUtcWallDate(date, format)
    : '';
};
