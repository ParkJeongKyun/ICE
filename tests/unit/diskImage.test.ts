import { describe, expect, it, vi } from 'vitest';
import {
  DISK_OPEN_LIMIT,
  ancestors,
  compareTime,
  entryLabel,
  isoTime,
  looksLikeDiskImage,
  mftNumber,
  parentPath,
  pathCrumbs,
  readDiskFile,
  sameEwfImage,
  wallClock,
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
    expect(entryLabel({ name: 'a.txt' }, '삭제됨')).toBe('a.txt');
    expect(entryLabel({ name: 'a.txt', deleted: true }, '삭제됨')).toBe(
      'a.txt (삭제됨)'
    );
  });

  it('MFT 번호는 go-ntfs 값의 첫 부분, FAT은 없음', () => {
    expect(mftNumber({ id: '38-128-1' })).toBe(38);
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

describe('wallClock', () => {
  it('FAT(local) 시각은 브라우저 시간대와 상관없이 적힌 그대로 보이게 바꿈', () => {
    const utc = Date.UTC(2024, 4, 1, 12, 30);
    const out = wallClock({
      name: 'a',
      path: '/a',
      dir: false,
      size: 1,
      modified: utc,
      local: true,
    });
    const d = new Date(out.modified!);
    expect([d.getHours(), d.getMinutes(), d.getDate()]).toEqual([12, 30, 1]);
    // NTFS(UTC)는 그대로
    const ntfs = { name: 'b', path: '/b', dir: false, size: 1, modified: utc };
    expect(wallClock(ntfs)).toBe(ntfs);
  });

  // 서머타임이 있는 시간대: 전환하는 날에도 1시간 어긋나지 않음 (평소 테스트는 UTC로 고정이라 따로)
  it.each([
    ['America/New_York', [2024, 3, 10, 4, 30]],
    ['America/New_York', [2024, 11, 3, 3, 30]],
    ['Europe/Berlin', [2024, 3, 31, 1, 30]],
    ['Europe/Berlin', [2024, 10, 27, 12, 0]],
    ['Asia/Seoul', [2024, 7, 1, 12, 0]],
  ])('%s %j: 적힌 시각 그대로, 에이전트용 문자열도 같음', (zone, parts) => {
    const saved = process.env.TZ;
    process.env.TZ = zone;
    try {
      const [y, mo, d, h, mi] = parts;
      const out = wallClock({
        name: 'a',
        path: '/a',
        dir: false,
        size: 1,
        modified: Date.UTC(y, mo - 1, d, h, mi),
        local: true,
      });
      const t = new Date(out.modified!);
      expect([
        t.getFullYear(),
        t.getMonth() + 1,
        t.getDate(),
        t.getHours(),
        t.getMinutes(),
      ]).toEqual(parts);
      // 시간대 정보가 없는 시각은 Z 없이 적힌 그대로
      const pad = (n: number) => String(n).padStart(2, '0');
      expect(isoTime(out.modified!, true)).toBe(
        `${y}-${pad(mo)}-${pad(d)}T${pad(h)}:${pad(mi)}:00`
      );
    } finally {
      process.env.TZ = saved;
    }
  });
});
