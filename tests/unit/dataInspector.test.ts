import { describe, expect, it } from 'vitest';
import {
  bytesToDOSDate,
  bytesToDOSDateTime,
  bytesToDOSTime,
  bytesToFILETIME,
  bytesToFloat32,
  bytesToGUID,
  bytesToOLETIME,
  bytesToSigned,
  firstUtf16,
  bytesToTimeT32,
  bytesToTimeT64,
  bytesToUnsigned,
  firstUtf8,
  decodeSLEB128,
  decodeULEB128,
} from '@/utils/dataInspector';

// 시간 값은 vitest.config.mts에서 TZ=UTC로 고정한 상태에서 비교

const bytes = (...values: number[]) => new Uint8Array(values);

/** 64비트 정수를 리틀 엔디안 8바이트로 */
const u64le = (value: bigint) => {
  const buffer = new Uint8Array(8);
  new DataView(buffer.buffer).setBigUint64(0, value, true);
  return buffer;
};

/** 날짜 → Windows FILETIME (1601-01-01부터 100ns 단위) */
const toFiletime = (iso: string) =>
  BigInt(Date.parse(iso) - Date.UTC(1601, 0, 1)) * 10_000n;

describe('정수', () => {
  it('엔디안에 따라 같은 바이트를 다르게 읽음', () => {
    const data = bytes(0x01, 0x02, 0x03, 0x04);
    expect(bytesToUnsigned(data, 4, true)).toBe(0x04030201n);
    expect(bytesToUnsigned(data, 4, false)).toBe(0x01020304n);
  });

  it('부호 있는 정수는 최상위 비트를 부호로 처리', () => {
    expect(bytesToSigned(bytes(0xff), 1, true)).toBe(-1n);
    expect(bytesToSigned(bytes(0x00, 0x80), 2, true)).toBe(-32768n);
    expect(bytesToSigned(bytes(0xff, 0x7f), 2, true)).toBe(32767n);
    expect(bytesToSigned(new Uint8Array(8).fill(0xff), 8, true)).toBe(-1n);
  });

  it('64비트 최댓값도 정밀도 손실 없이 읽음', () => {
    expect(bytesToUnsigned(new Uint8Array(8).fill(0xff), 8, true)).toBe(
      0xffff_ffff_ffff_ffffn
    );
  });

  it('24비트 정수', () => {
    expect(bytesToUnsigned(bytes(0x01, 0x02, 0x03), 3, true)).toBe(0x030201n);
    expect(bytesToUnsigned(bytes(0x01, 0x02, 0x03), 3, false)).toBe(0x010203n);
    expect(bytesToSigned(bytes(0xff, 0xff, 0xff), 3, true)).toBe(-1n);
    expect(bytesToSigned(bytes(0x00, 0x00, 0x80), 3, true)).toBe(-8388608n);
  });

  it('Float32', () => {
    // 1.5 = 0x3FC00000
    expect(bytesToFloat32(bytes(0x00, 0x00, 0xc0, 0x3f), true)).toBe(1.5);
    expect(bytesToFloat32(bytes(0x3f, 0xc0, 0x00, 0x00), false)).toBe(1.5);
    expect(bytesToFloat32(bytes(0x00), true)).toBeNull();
  });
});

describe('LEB128', () => {
  it('ULEB128', () => {
    expect(decodeULEB128(bytes(0x02))).toBe('2');
    expect(decodeULEB128(bytes(0xe5, 0x8e, 0x26))).toBe('624485');
  });

  it('SLEB128 음수', () => {
    expect(decodeSLEB128(bytes(0x7f))).toBe('-1');
    expect(decodeSLEB128(bytes(0xc0, 0xbb, 0x78))).toBe('-123456');
  });

  it('끝나지 않은 값은 "-"', () => {
    expect(decodeULEB128(bytes(0x80, 0x80))).toBe('-');
  });
});

describe('FILETIME', () => {
  it('Windows FILETIME을 날짜로 변환', () => {
    expect(
      bytesToFILETIME(u64le(toFiletime('2024-01-01T00:00:00Z')), true)
    ).toBe('2024-01-01 00:00:00 +00:00');
  });

  it('하위 32비트의 최상위 비트가 1이어도 정확히 변환', () => {
    // 하위 32비트 = 0xFF7C4000 (최상위 비트 1)
    const filetime = toFiletime('2026-03-17T00:00:00Z');
    expect(filetime & 0x8000_0000n).not.toBe(0n);

    expect(bytesToFILETIME(u64le(filetime), true)).toBe(
      '2026-03-17 00:00:00 +00:00'
    );
    expect(bytesToFILETIME(u64le(filetime).reverse(), false)).toBe(
      '2026-03-17 00:00:00 +00:00'
    );
  });

  it('0은 유효하지 않은 값', () => {
    expect(bytesToFILETIME(new Uint8Array(8), true)).toBe('-');
  });
});

describe('DOS 날짜/시간', () => {
  // 2026-03-17 09:05:06
  // 날짜 = (2026-1980)<<9 | 3<<5 | 17 = 0x5C71
  // 시간 = 9<<11 | 5<<5 | 6/2 = 0x48A3
  const date = bytes(0x71, 0x5c);
  const time = bytes(0xa3, 0x48);

  it('DOS 날짜와 시간', () => {
    expect(bytesToDOSDate(date, true)).toBe('2026-03-17');
    expect(bytesToDOSTime(time, true)).toBe('09:05:06');
  });

  it('DOS 날짜+시간 (ZIP 등: 시간 2바이트 다음 날짜 2바이트)', () => {
    expect(bytesToDOSDateTime(bytes(...time, ...date), true)).toBe(
      '2026-03-17 09:05:06'
    );
  });

  it('빅 엔디안: 네 바이트가 통째로 뒤집힌 것', () => {
    const value = new Uint8Array([...time, ...date]).reverse();
    expect(bytesToDOSDateTime(value, false)).toBe('2026-03-17 09:05:06');
  });

  it('없는 날은 다음 달로 넘기지 않음', () => {
    // 2024-02-31
    expect(bytesToDOSDate(bytes(0x5f, 0x58), true)).toBe('-');
  });

  it('날짜 표시 형식 설정과 관계없이 변환', () => {
    const value = bytes(...time, ...date);
    expect(bytesToDOSDateTime(value, true, 'US')).toBe('03/17/2026 09:05:06');
    expect(bytesToDOSDateTime(value, true, 'KO')).toBe(
      '2026년 03월 17일 09:05:06'
    );
  });

  it('잘못된 월/일은 "-"', () => {
    expect(bytesToDOSDate(bytes(0x00, 0x00), true)).toBe('-');
  });
});

describe('기타 시간 형식', () => {
  it('Unix time_t', () => {
    // 1700000000 = 0x6553F100
    expect(bytesToTimeT32(bytes(0x00, 0xf1, 0x53, 0x65), true)).toBe(
      '2023-11-14 22:13:20 +00:00'
    );
    expect(bytesToTimeT64(u64le(1_700_000_000n), true)).toBe(
      '2023-11-14 22:13:20 +00:00'
    );
  });

  it('OLE 날짜 (1899-12-30부터 일 단위 실수)', () => {
    const buffer = new Uint8Array(8);
    new DataView(buffer.buffer).setFloat64(0, 45000.5, true);
    expect(bytesToOLETIME(buffer, true)).toBe('2023-03-15 12:00:00');
  });

  it('시간대가 있는 값은 고른 시간대로, 없는 값은 적힌 그대로', () => {
    const timeT = bytes(0x00, 0xf1, 0x53, 0x65);
    const ole = new Uint8Array(8);
    new DataView(ole.buffer).setFloat64(0, 45000.5, true);
    const before = process.env.TZ;
    process.env.TZ = 'Asia/Seoul';
    try {
      expect(bytesToTimeT32(timeT, true)).toBe('2023-11-15 07:13:20 +09:00');
      expect(bytesToTimeT32(timeT, true, 'ISO', 'utc')).toBe(
        '2023-11-14 22:13:20 +00:00'
      );
      expect(bytesToOLETIME(ole, true)).toBe('2023-03-15 12:00:00');
    } finally {
      process.env.TZ = before;
    }
  });
});

describe('GUID', () => {
  it('리틀 엔디안은 앞 세 그룹의 바이트 순서를 뒤집음', () => {
    const data = bytes(
      0x33,
      0x22,
      0x11,
      0x00,
      0x55,
      0x44,
      0x77,
      0x66,
      0x88,
      0x99,
      0xaa,
      0xbb,
      0xcc,
      0xdd,
      0xee,
      0xff
    );
    expect(bytesToGUID(data, true)).toBe(
      '00112233-4455-6677-8899-aabbccddeeff'
    );
  });
});

describe('OLE 날짜와 64비트 time_t', () => {
  const ole = (days: number) => {
    const b = new Uint8Array(8);
    new DataView(b.buffer).setFloat64(0, days, true);
    return bytesToOLETIME(b, true);
  };
  it('하루의 모든 초가 그대로 (1초 이르게 나오지 않음)', () => {
    for (let s = 0; s < 86_400; s += 7) {
      const at = new Date(Date.UTC(2023, 2, 15) + s * 1000).toISOString();
      expect(ole(45000 + s / 86_400)).toBe(at.slice(0, 19).replace('T', ' '));
    }
  });
  it('음수의 시각은 앞으로 세고, 나타낼 수 없는 값은 날짜로 보이지 않음', () => {
    expect(ole(-1.25)).toBe('1899-12-29 06:00:00');
    for (const days of [1e8, -1e8, NaN, Infinity]) expect(ole(days)).toBe('-');
  });
  it('1970년 전의 64비트 time_t', () => {
    const b = new Uint8Array(8);
    new DataView(b.buffer).setBigInt64(0, -86_400n, true);
    expect(bytesToTimeT64(b, true, 'ISO', 'utc')).toContain(
      '1969-12-31 00:00:00'
    );
  });
});

it('첫 글자: 한글과 이모지도 깨지지 않음', () => {
  const utf8 = new TextEncoder().encode('가나');
  expect(firstUtf8(utf8)).toBe('가');
  expect(firstUtf8(new TextEncoder().encode('😀a'))).toBe('😀');
  expect(firstUtf8(utf8.slice(1))).toBe('\ufffd');
  expect(firstUtf8(bytes(0xff, 0x41, 0x42))).toBe('\ufffd');
  expect(firstUtf16(bytes(0x00, 0xd8, 0x41, 0x00), true)).toBe('\ufffd');
  const utf16 = new Uint8Array(new Uint16Array([0xd83d, 0xde00, 0x41]).buffer);
  expect(firstUtf16(utf16, true)).toBe('😀');
  expect(firstUtf16(utf16.slice(4), true)).toBe('A');
});
