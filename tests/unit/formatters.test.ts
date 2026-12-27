import { describe, expect, it } from 'vitest';
import { fileStamp } from '@/utils/saveFile';
import {
  formatBytes,
  formatOffset,
  getBytes,
  getDate,
  getZonedDate,
  getExifDate,
} from '@/utils/formatters';

describe('formatOffset', () => {
  it.each([
    ['hexadecimal', '255(0xFF)'],
    ['octal', '255(0o377)'],
    ['binary', '255(0b11111111)'],
    ['decimal', '255'],
  ] as const)('%s', (base, expected) => {
    expect(formatOffset(255, base)).toBe(expected);
  });
});

describe('formatBytes', () => {
  it.each([
    [0, '0 B'],
    [1023, '1023 B'],
    [1024, '1 KB'],
    [1536, '1.5 KB'],
    [5 * 1024 * 1024, '5 MB'],
    [2 ** 50, '1 PB'],
  ])('%d', (bytes, expected) => {
    expect(formatBytes(bytes)).toBe(expected);
  });
});

describe('getBytes', () => {
  it('사람이 읽는 단위와 원래 바이트 수를 함께 표시', () => {
    expect(getBytes(2048)).toBe(`2 KB (${(2048).toLocaleString()} Byte)`);
  });
});

describe('getDate', () => {
  it('형식별로 포맷', () => {
    const date = new Date(2026, 2, 17, 9, 5, 7);
    expect(getDate(date, 'ISO')).toBe('2026-03-17 09:05:07');
    expect(getDate(date, 'US')).toBe('03/17/2026 09:05:07');
    expect(getDate(date, 'KO')).toBe('2026년 03월 17일 09:05:07');
  });

  it('잘못된 날짜는 빈 문자열', () => {
    expect(getDate('not a date')).toBe('');
  });
});

describe('getZonedDate', () => {
  it('표준시가 없던 옛날은 UTC로 (시각과 차이 표시가 어긋나지 않게)', () => {
    const before = process.env.TZ;
    process.env.TZ = 'Asia/Seoul';
    try {
      expect(getZonedDate(Date.UTC(1601, 0, 1), 'ISO')).toBe(
        '1601-01-01 00:00:00 +00:00'
      );
      expect(getZonedDate(Date.UTC(2026, 0, 1), 'ISO')).toBe(
        '2026-01-01 09:00:00 +09:00'
      );
    } finally {
      process.env.TZ = before;
    }
  });
});

it('EXIF 시각: 적힌 그대로, 없는 날이나 빈 값은 바꾸지 않음', () => {
  expect(getExifDate('2024:03:10 02:30:00')).toBe('2024-03-10 02:30:00');
  expect(getExifDate('2024:03:10')).toBe('2024-03-10 00:00:00');
  for (const raw of ['2024:02:31 00:00:00', '0000:00:00 00:00:00', '    :  '])
    expect(getExifDate(raw)).toBe('');
});

describe('파일 이름의 시각', () => {
  it('이 컴퓨터의 시각으로, 자리를 맞춰', () => {
    expect(fileStamp(new Date(2026, 11, 27, 9, 37, 47))).toBe(
      '20261227-093747'
    );
    expect(fileStamp(new Date(2027, 0, 2, 3, 4, 5))).toBe('20270102-030405');
  });
});
