import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { describe, expect, it, vi } from 'vitest';
import {
  DISK_OPEN_LIMIT,
  ancestors,
  compareTime,
  createdBeforeName,
  contentHints,
  entryLabel,
  isPartial,
  markPartial,
  entryTimes,
  compareEwfHashes,
  entryDate,
  ewfDetails,
  isoTime,
  looksLikeDiskImage,
  mftNumber,
  parentPath,
  pathCrumbs,
  readDiskFile,
  groupFiles,
  sameEwfImage,
  unsearchedPartitions,
} from '@/utils/diskImage';
import type { WorkerManager } from '@/utils/WorkerManager';

const SIZE = 128 * 1024;

/** 앞 1KB를 채운 가짜 이미지 파일 */
function image(fill: (b: Uint8Array) => void, size = SIZE) {
  const b = new Uint8Array(size);
  fill(b);
  return new File([b], 'disk.img');
}
const ascii = (b: Uint8Array, at: number, s: string) =>
  [...s].forEach((c, i) => (b[at + i] = c.charCodeAt(0)));
const signature = (b: Uint8Array) => {
  b[510] = 0x55;
  b[511] = 0xaa;
};
/** MBR 파티션 항목 하나 (상태, 종류, 섹터 수) */
const partition = (
  b: Uint8Array,
  i: number,
  status: number,
  type: number,
  sectors: number
) => {
  const at = 446 + i * 16;
  b[at] = status;
  b[at + 4] = type;
  new DataView(b.buffer).setUint32(at + 12, sectors, true);
};

describe('looksLikeDiskImage', () => {
  it('GPT, NTFS·FAT 볼륨, MBR을 알아봄', async () => {
    expect(
      await looksLikeDiskImage(image((b) => ascii(b, 512, 'EFI PART')))
    ).toBe(true);
    expect(
      await looksLikeDiskImage(
        image((b) => (signature(b), ascii(b, 3, 'NTFS    ')))
      )
    ).toBe(true);
    expect(
      await looksLikeDiskImage(
        image((b) => (signature(b), ascii(b, 82, 'FAT32')))
      )
    ).toBe(true);
    expect(
      await looksLikeDiskImage(
        image((b) => (signature(b), ascii(b, 54, 'FAT16')))
      )
    ).toBe(true);
    expect(
      await looksLikeDiskImage(
        image((b) => (signature(b), partition(b, 0, 0x80, 0x07, 204800)))
      )
    ).toBe(true);
  });

  it.each(['ext4.img', 'hfs.img', 'apfs.img', 'disc.iso'])(
    '%s: 리눅스·맥·CD 이미지도 알아봄',
    async (name) => {
      const bytes = gunzipSync(
        readFileSync(join(__dirname, '../fixtures', `${name}.gz`))
      );
      expect(await looksLikeDiskImage(new File([bytes], name))).toBe(true);
    }
  );

  it('ext의 두 바이트 표시만 우연히 맞는 파일은 아님', async () => {
    const file = image((b) => {
      b.fill(0x41);
      b[1080] = 0x53;
      b[1081] = 0xef;
    });
    expect(await looksLikeDiskImage(file)).toBe(false);
  });

  it('암호화된 볼륨 이미지 (BitLocker, LUKS)도 알아봄', async () => {
    expect(
      await looksLikeDiskImage(
        image((b) => (signature(b), ascii(b, 3, '-FVE-FS-')))
      )
    ).toBe(true);
    expect(
      await looksLikeDiskImage(image((b) => ascii(b, 0, 'LUKS\xba\xbe')))
    ).toBe(true);
  });

  it('E01은 작은 조각 파일도 알아봄 (맨 앞 EVF 표시)', async () => {
    const evf = (b: Uint8Array) =>
      b.set([0x45, 0x56, 0x46, 0x09, 0x0d, 0x0a, 0xff, 0x00]);
    expect(await looksLikeDiskImage(image(evf, 4096))).toBe(true);
    expect(
      await looksLikeDiskImage(image((b) => ascii(b, 0, 'EVF'), 4096))
    ).toBe(false);
  });

  it('디스크 이미지가 아니면 false (서명만 있거나 항목이 엉터리이거나 너무 작음)', async () => {
    // 55AA만 있고 파티션 항목이 비어 있음
    expect(await looksLikeDiskImage(image(signature))).toBe(false);
    // 상태 바이트가 0x00/0x80이 아니면 MBR이 아님 (우연히 55AA로 끝나는 파일)
    expect(
      await looksLikeDiskImage(
        image((b) => (signature(b), partition(b, 0, 0x37, 0x07, 1000)))
      )
    ).toBe(false);
    expect(await looksLikeDiskImage(image(() => undefined))).toBe(false);
    expect(
      await looksLikeDiskImage(image((b) => ascii(b, 512, 'EFI PART'), 4096))
    ).toBe(false);
  });
});

describe('NTFS 시각', () => {
  it('기록된 시각만 정한 순서로 ($FILE_NAME의 0은 모르는 시각)', () => {
    expect(
      entryTimes({
        created: 2,
        changed: 3,
        modified: 1,
        nameTimes: [5, 0, 7, 8],
      })
    ).toEqual([
      { key: 'modified', ms: 1 },
      { key: 'created', ms: 2 },
      { key: 'changed', ms: 3 },
      { key: 'nameCreated', ms: 5 },
      { key: 'nameChanged', ms: 7 },
      { key: 'nameAccessed', ms: 8 },
    ]);
    expect(entryTimes({})).toEqual([]);
  });

  it('만든 시각이 $FILE_NAME보다 이를 때만 알림 (모르는 시각은 비교하지 않음)', () => {
    expect(createdBeforeName({ created: 1, nameTimes: [2, 2, 2, 2] })).toBe(
      true
    );
    expect(createdBeforeName({ created: 2, nameTimes: [2, 2, 2, 2] })).toBe(
      false
    );
    expect(createdBeforeName({ created: -5, nameTimes: [0, 2, 2, 2] })).toBe(
      false
    );
    expect(createdBeforeName({ nameTimes: [2, 2, 2, 2] })).toBe(false);
    expect(createdBeforeName({ created: 1 })).toBe(false);
  });
});

describe('unsearchedPartitions', () => {
  it('읽지 못하는 파티션만 (파일이 없는 예약 영역·스왑은 뺌)', () => {
    const part = (index: number, type: string, fs = '') => ({
      index,
      type,
      fs,
      start: 0,
      size: 1,
    });
    const partitions = [
      part(1, '0x07', 'ntfs'),
      part(2, '0x83'),
      part(3, '0x82'),
      part(4, 'e3c9e316-0b5c-4db8-817d-f92df00215ae'),
    ];
    expect(unsearchedPartitions({ partitions }).map((p) => p.index)).toEqual([
      2,
    ]);
  });
});

describe('sameEwfImage', () => {
  it('확장자만 다른 E01 조각끼리 같은 이미지', () => {
    expect(sameEwfImage('case1.E01', 'CASE1.e02')).toBe(true);
    expect(sameEwfImage('case1.E01', 'case1.EAA')).toBe(true);
    expect(sameEwfImage('case1.E01', 'case2.E02')).toBe(false);
    expect(sameEwfImage('case1.E01', 'case1.dd')).toBe(false);
  });
});

describe('경로·번호 도우미', () => {
  it('상위 폴더, 들어 있는 폴더들, 경로 칸', () => {
    expect(parentPath('/DCIM/a.jpg')).toBe('/DCIM');
    expect(parentPath('/a.jpg')).toBe('/');
    expect(parentPath('/')).toBe('/');
    expect(ancestors('/DCIM/100/a.jpg')).toEqual(['/', '/DCIM', '/DCIM/100']);
    expect(pathCrumbs('disk.img', 'C · NTFS', '/DCIM/a.jpg')).toEqual([
      { label: 'disk.img', path: '/' },
      { label: 'C · NTFS', path: '/' },
      { label: 'DCIM', path: '/DCIM' },
      { label: 'a.jpg', path: '/DCIM/a.jpg' },
    ]);
    // 볼륨이 없는 ZIP
    expect(pathCrumbs('a.zip', null, '/x')).toEqual([
      { label: 'a.zip', path: '/' },
      { label: 'x', path: '/x' },
    ]);
  });

  it('시각 정렬: 시각 없는 항목은 1970년 이전 시각과 섞이지 않고 맨 앞에', () => {
    const old = -315_619_200_000; // 1960
    const rows = [
      { name: 'new', at: Date.UTC(2020, 0) },
      { name: 'none1' },
      { name: 'old', at: old },
      { name: 'none2' },
    ] as { name: string; at?: number }[];
    expect(
      [...rows].sort((a, b) => compareTime(a.at, b.at)).map((r) => r.name)
    ).toEqual(['none1', 'none2', 'old', 'new']);
  });

  it('지워진 항목 이름에는 표시를 붙임', () => {
    const t = (key: string) => (key === 'deleted' ? '삭제됨' : '덮어써짐');
    const deleted = { name: 'a.txt', deleted: true };
    expect(entryLabel({ name: 'a.txt' }, t)).toBe('a.txt');
    // 말풍선과 읽어 주는 이름에도 숨은 문자를 드러냄
    expect(entryLabel({ name: 'a\u202etxt.exe' }, t)).toBe('a[U+202E]txt.exe');
    expect(entryLabel(deleted, t)).toBe('a.txt (삭제됨)');
    expect(entryLabel({ ...deleted, overwritten: true }, t)).toBe(
      'a.txt (삭제됨, 덮어써짐)'
    );
    expect(entryLabel({ name: 'a.txt', encrypted: true }, (k) => k)).toBe(
      'a.txt (encrypted)'
    );
  });

  it('내용을 그대로 믿으면 안 되는 이유를 모두 알리고, 일부만 읽은 목록을 구별', () => {
    const t = (key: string) => key;
    expect(contentHints({}, t)).toEqual([]);
    expect(
      contentHints({ truncated: true, assumed: true, doubt: 'shared' }, t)
    ).toEqual(['truncatedHint', 'assumedHint', 'doubtHints.shared']);
    expect(contentHints({ elsewhere: 'cloud' }, t)).toEqual([
      'elsewhereHints.cloud',
    ]);
    const list = [{ name: 'a', path: '/a', dir: false, size: 0 }];
    expect(isPartial(list)).toBe(false);
    markPartial(list);
    expect(isPartial(list)).toBe(true);
    expect(isPartial([...list])).toBe(false);
  });

  it('MFT 번호, FAT은 없음', () => {
    expect(mftNumber({ id: '37' })).toBe(37);
    expect(mftNumber({})).toBeUndefined();
  });
});

describe('readDiskFile', () => {
  const entry = (size: number) => ({
    name: 'photo.jpg',
    path: '/DCIM/photo.jpg',
    dir: false,
    size,
    modified: 1_700_000_000_000,
  });
  // 0~255가 되풀이되는 가짜 이미지 (자른 위치를 내용으로 확인)
  const image = new File(
    [Uint8Array.from({ length: 64 * 1024 }, (_, i) => i % 256)],
    'disk.img'
  );
  const bytes = async (f: Blob) => new Uint8Array(await f.arrayBuffer());

  it('위치 목록이 있으면 이미지를 잘라 이어 붙임 (조각난 파일, 0 구간 포함, 읽기 요청 없음)', async () => {
    const execute = vi.fn(async (type: string) => {
      if (type !== 'DISK_EXTENTS') throw new Error('no read expected');
      return {
        data: {
          size: 10 + 3 + 5,
          extents: [
            { offset: 100, length: 10 },
            { offset: 0, length: 3, zero: true },
            { offset: 40000, length: 5 },
          ],
        },
      };
    });
    const file = await readDiskFile(
      { execute } as unknown as WorkerManager,
      image,
      { session: 7, format: 'raw' },
      1,
      entry(18)
    );

    expect(execute).toHaveBeenCalledTimes(1);
    expect(execute.mock.calls[0]).toEqual([
      'DISK_EXTENTS',
      { session: 7, partition: 1, diskPath: '/DCIM/photo.jpg' },
    ]);
    expect(file.name).toBe('photo.jpg');
    expect(file.lastModified).toBe(1_700_000_000_000);
    expect([...(await bytes(file))]).toEqual([
      ...Array.from({ length: 10 }, (_, i) => (100 + i) % 256),
      0,
      0,
      0,
      ...Array.from({ length: 5 }, (_, i) => (40000 + i) % 256),
    ]);
  });

  it('큰 0 구간도 1MB 조각을 되풀이해 채움 (1GB 제한 없음)', async () => {
    const big = 3 * 1024 * 1024 + 7;
    const execute = vi.fn(async () => ({
      data: { size: big, extents: [{ offset: 0, length: big, zero: true }] },
    }));
    const file = await readDiskFile(
      { execute } as unknown as WorkerManager,
      image,
      { session: 1, format: 'raw' },
      0,
      entry(big)
    );
    expect(file.size).toBe(big);
    expect((await bytes(file.slice(big - 3))).every((b) => b === 0)).toBe(true);
  });

  it('위치로 나타낼 수 없으면(압축 등) 8MB씩 읽어 만듦', async () => {
    const size = 8 * 1024 * 1024 * 2 + 10;
    const execute = vi.fn(
      async (type: string, req: { offset?: number; length?: number }) =>
        type === 'DISK_EXTENTS'
          ? { data: { size, extents: null } }
          : {
              data: new Uint8Array(req.length!).fill(req.offset === 0 ? 1 : 2),
            }
    );
    const file = await readDiskFile(
      { execute } as unknown as WorkerManager,
      image,
      { session: 7, format: 'raw' },
      1,
      entry(size)
    );

    const reads = execute.mock.calls.filter(([type]) => type === 'DISK_READ');
    expect(reads.map(([, req]) => [req.offset, req.length])).toEqual([
      [0, 8 * 1024 * 1024],
      [8 * 1024 * 1024, 8 * 1024 * 1024],
      [16 * 1024 * 1024, 10],
    ]);
    expect(file.size).toBe(size);
    expect([
      (await bytes(file.slice(0, 1)))[0],
      (await bytes(file.slice(size - 1)))[0],
    ]).toEqual([1, 2]);
  });

  it('E01은 위치 목록이 있어도 이미지 파일을 자르지 않고 엔진이 풀어 준 내용을 읽음', async () => {
    const execute = vi.fn(async (type: string, req: { length?: number }) =>
      type === 'DISK_EXTENTS'
        ? { data: { size: 5, extents: [{ offset: 100, length: 5 }] } }
        : { data: new Uint8Array(req.length!).fill(9) }
    );
    const file = await readDiskFile(
      { execute } as unknown as WorkerManager,
      image,
      { session: 3, format: 'ewf' },
      0,
      entry(5)
    );
    expect(execute.mock.calls.map(([type]) => type)).toEqual([
      'DISK_EXTENTS',
      'DISK_READ',
    ]);
    expect([...(await bytes(file))]).toEqual([9, 9, 9, 9, 9]);
  });

  it('수정 시각이 없으면 지금 시각으로 채우지 않음', async () => {
    const execute = vi.fn(async () => ({
      data: { size: 5, extents: [{ offset: 0, length: 5 }] },
    }));
    const file = await readDiskFile(
      { execute } as unknown as WorkerManager,
      image,
      { session: 1, format: 'raw' },
      0,
      { ...entry(5), modified: undefined }
    );
    expect(file.lastModified).toBe(0);
  });

  it('엔진이 덜 읽어 주면 잘린 파일을 만들지 않고 실패', async () => {
    const execute = vi.fn(async (type: string) =>
      type === 'DISK_EXTENTS'
        ? { data: { size: 10, extents: null } }
        : { data: new Uint8Array(7) }
    );
    await expect(
      readDiskFile(
        { execute } as unknown as WorkerManager,
        image,
        { session: 1, format: 'raw' },
        0,
        entry(10)
      )
    ).rejects.toThrow('DISK_SHORT_READ');
  });

  it('읽어서 만드는 방식만 크기 제한이 있음', async () => {
    const execute = vi.fn(async () => ({
      data: { size: DISK_OPEN_LIMIT + 1, extents: null },
    }));
    await expect(
      readDiskFile(
        { execute } as unknown as WorkerManager,
        image,
        { session: 1, format: 'raw' },
        0,
        entry(DISK_OPEN_LIMIT + 1)
      )
    ).rejects.toThrow('DISK_FILE_TOO_LARGE');
    expect(execute).toHaveBeenCalledTimes(1);
  });
});

describe('entryDate', () => {
  it('NTFS는 UTC와의 차이를 붙이고, FAT은 시간대 설정과 상관없이 적힌 그대로', () => {
    const before = process.env.TZ;
    process.env.TZ = 'Asia/Seoul';
    try {
      const ms = Date.UTC(2024, 4, 1, 12, 30);
      const ui = { dateFormat: 'ISO', timeZone: 'local' } as const;
      const utc = { ...ui, timeZone: 'utc' } as const;
      expect(entryDate(ms, ui, false)).toBe('2024-05-01 21:30:00 +09:00');
      expect(entryDate(ms, utc, false)).toBe('2024-05-01 12:30:00 +00:00');
      expect(entryDate(ms, ui, true)).toBe('2024-05-01 12:30:00');
      expect(entryDate(ms, utc, true)).toBe('2024-05-01 12:30:00');
    } finally {
      process.env.TZ = before;
    }
  });
});

describe('FAT 시각', () => {
  it('서머타임으로 사라지는 시각도 적힌 그대로 (1시간 밀리지 않음)', () => {
    const before = process.env.TZ;
    process.env.TZ = 'America/New_York'; // 2024-03-10 02:30은 없는 시각
    try {
      const ms = Date.UTC(2024, 2, 10, 2, 30);
      const ui = { dateFormat: 'ISO', timeZone: 'local' } as const;
      expect(entryDate(ms, ui, true)).toBe('2024-03-10 02:30:00');
      expect(isoTime(ms, true)).toBe('2024-03-10T02:30:00');
      expect(isoTime(ms)).toBe('2024-03-10T02:30:00.000Z');
    } finally {
      process.env.TZ = before;
    }
  });
});

describe('compareEwfHashes', () => {
  const now = { md5: 'aa', sha1: 'bb' };
  it.each([
    [{ MD5: 'AA' }, 'match', ['MD5']],
    [{ MD5: 'aa', SHA1: 'cc' }, 'mismatch', ['MD5', 'SHA1']],
    [{ 'Case Number': '12' }, 'noHash', []],
    [null, 'noHash', []],
  ])('%j → %s', (info, status, compared) => {
    expect(compareEwfHashes(info as Record<string, string>, now)).toEqual({
      status,
      compared,
      ...now,
    });
  });
});

describe('ewfDetails', () => {
  it('취득 시각: 유닉스 초는 숫자로, FTK Imager 형식은 읽기 좋게, 모르는 형식은 그대로', () => {
    const acquired = (value: string) =>
      ewfDetails({ 'Acquisition date and time': value })[0].value;
    expect(acquired('1300000000')).toBe(1_300_000_000_000);
    expect(acquired('2018 4 6 12 50 44')).toBe('2018-04-06 12:50:44');
    expect(acquired('April 6')).toBe('April 6');
  });
});

it('함께 고른 파일: 나뉜 E01만 모으고, 이름이 겹치면 다른 이미지로', () => {
  const names = [
    'b.txt',
    'a.E02',
    'c.e01',
    'A.E01',
    'a.E03',
    'a.E01',
    'a.E01.txt',
  ];
  const groups = groupFiles(names.map((n) => new File([], n)));
  expect(groups.map((g) => g.map((f) => f.name))).toEqual([
    ['b.txt'],
    ['A.E01', 'a.E02', 'a.E03'],
    ['c.e01'],
    ['a.E01'],
    ['a.E01.txt'],
  ]);
});
