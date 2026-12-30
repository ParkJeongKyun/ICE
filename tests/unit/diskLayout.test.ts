/** 파티션 표: 여러 모양과, 망가졌거나 숨긴 것을 알리는지 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { vi, beforeAll, expect, it } from 'vitest';
import { DISK_RUNTIME_PATH, WASM_MANIFEST } from '@/constants/wasm';
import { Engine } from '@/workers/disk/engine';
import { crc32 } from '@/workers/disk/layout';
import { DiskSessions } from '@/workers/disk/sessions';

// 엔진을 띄우므로 컴퓨터가 바쁘면 오래 걸릴 수 있음
vi.setConfig({ testTimeout: 30_000 });

const root = join(__dirname, '../..');
const MB = 1 << 20;
let disks: DiskSessions;
beforeAll(async () => {
  const wasm = join(root, 'public', WASM_MANIFEST.disk);
  disks = new DiskSessions(
    await Engine.load(
      createRequire(import.meta.url)(join(root, 'public', DISK_RUNTIME_PATH)),
      { locateFile: () => wasm }
    )
  );
});

/** 시험 디스크의 FAT12 볼륨 (4096섹터) */
const volume = readFileSync(join(root, 'tests/fixtures/disk.img')).subarray(
  64 * 512,
  (64 + 4096) * 512
);

class Disk {
  bytes: Buffer;
  constructor(size = 8 * MB) {
    this.bytes = Buffer.alloc(size);
  }
  /** MBR·EBR의 항목 하나 (자리는 섹터) */
  entry(
    table: number,
    slot: number,
    type: number,
    start: number,
    size: number
  ) {
    const at = table * 512 + 446 + slot * 16;
    this.bytes[at + 4] = type;
    this.bytes.writeUInt32LE(start, at + 8);
    this.bytes.writeUInt32LE(size, at + 12);
    this.bytes.writeUInt16LE(0xaa55, table * 512 + 510);
    return this;
  }
  put(sector: number, data: Uint8Array | string) {
    this.bytes.set(
      typeof data === 'string' ? Buffer.from(data, 'latin1') : data,
      sector * 512
    );
    return this;
  }
  /** GPT의 머리와 항목 하나 */
  gpt(
    sector: number,
    at: number,
    other: number,
    table: number,
    first: number,
    last: number,
    name = 'A'
  ) {
    const items = this.bytes.subarray(table * sector, table * sector + 4 * 128);
    Buffer.from('A2A0D0EBE5B9334487C068B6B72699C7', 'hex').copy(items);
    items.writeBigUInt64LE(BigInt(first), 32);
    items.writeBigUInt64LE(BigInt(last), 40);
    items.write(name, 56, 'utf16le');
    const h = this.bytes.subarray(at * sector, at * sector + 512);
    h.write('EFI PART', 'latin1');
    h.writeUInt32LE(0x10000, 8);
    h.writeUInt32LE(92, 12);
    h.writeUInt32LE(0, 16);
    h.writeBigUInt64LE(BigInt(at), 24);
    h.writeBigUInt64LE(BigInt(other), 32);
    h.writeBigUInt64LE(BigInt(table), 72);
    h.writeUInt32LE(4, 80);
    h.writeUInt32LE(128, 84);
    h.writeUInt32LE(crc32(items), 88);
    h.writeUInt32LE(crc32(h.subarray(0, 92)), 16);
    return this;
  }
  open() {
    const { bytes } = this;
    const { table, partitions, notes } = disks.open([
      {
        name: 'disk.img',
        size: bytes.length,
        read(offset, target) {
          const part = bytes.subarray(offset, offset + target.length);
          target.set(part);
          return part.length;
        },
      },
    ]);
    return {
      table,
      parts: partitions.map((p) => [p.index, p.start / 512, p.size / 512]),
      types: partitions.map((p) => p.type),
      fs: partitions.map((p) => p.fs),
      kinds: partitions.map((p) => p.kind),
      notes: [...(notes ?? [])],
    };
  }
}

it('확장 파티션 안의 논리 드라이브는 5번부터', () => {
  const disk = new Disk()
    .entry(0, 0, 0x07, 63, 1900)
    .entry(0, 1, 0x0f, 2048, 8192)
    .entry(2048, 0, 0x0c, 63, 2000)
    .entry(2048, 1, 0x05, 4096, 4096)
    .entry(6144, 0, 0x07, 63, 3000);
  expect(disk.open()).toMatchObject({
    table: 'mbr',
    parts: [
      [1, 63, 1900],
      [5, 2111, 2000],
      [6, 6207, 3000],
    ],
    types: ['0x07', '0x0C', '0x07'],
    notes: [],
  });
});

it('확장 파티션이 둘이거나, 항목이 아무 칸에나 있거나, 자기를 다시 가리켜도', () => {
  const two = new Disk()
    .entry(0, 0, 0x0f, 2048, 4096)
    .entry(0, 1, 0x05, 6144, 4096)
    .entry(2048, 0, 0x0c, 63, 1000)
    .entry(6144, 0, 0x07, 63, 1000);
  expect(two.open().parts.map(([index]) => index)).toEqual([5, 6]);
  const odd = new Disk()
    .entry(0, 3, 0x05, 2048, 12000)
    .entry(2048, 0, 0x04, 63, 1000)
    .entry(2048, 1, 0x04, 1100, 1000)
    .entry(2048, 2, 0x05, 4096, 4000)
    .entry(6144, 0, 0x06, 63, 1000)
    .entry(6144, 3, 0x05, 4096, 4000);
  expect(odd.open().parts.map(([index, start]) => [index, start])).toEqual([
    [5, 2111],
    [6, 3148],
    [7, 6207],
  ]);
});

it('이미지 끝을 넘는 파티션은 끝까지로, 밖에서 시작하면 빼고 알림', () => {
  const disk = new Disk(MB)
    .entry(0, 0, 0x07, 63, 4000)
    .entry(0, 1, 0x07, 9000, 100);
  expect(disk.open()).toMatchObject({
    parts: [[1, 63, 2048 - 63]],
    notes: ['partitionCut', 'partitionOutside'],
  });
});

it('망가진 확장 표, 이미지 밖의 다음 표', () => {
  const disk = new Disk()
    .entry(0, 0, 0x06, 2048, 100)
    .entry(0, 1, 0x05, 4096, 8000);
  expect(disk.open()).toMatchObject({
    parts: [[1, 2048, 100]],
    notes: ['extendedDamaged'],
  });
  disk.entry(4096, 0, 0x06, 63, 100).entry(4096, 1, 0x05, 0x100000, 100);
  expect(disk.open().parts).toHaveLength(2);
  expect(disk.open().notes).toEqual(['partitionOutside']);
});

it('종류를 0으로 바꿔 숨긴 파티션도 볼륨이 있으면 보여 줌', () => {
  const disk = new Disk()
    .put(8192, volume)
    .entry(0, 0, 0x06, 2048, 100)
    .entry(0, 1, 0x00, 8192, 4096)
    .entry(0, 2, 0x00, 100, 100);
  expect(disk.open()).toMatchObject({
    parts: [
      [1, 2048, 100],
      [2, 8192, 4096],
    ],
    fs: ['', 'fat12'],
    types: ['0x06', '0x00'],
  });
});

it('GPT: 앞의 것, 망가지면 끝의 예비, 둘이 다르면 알림', () => {
  const last = 16383;
  const disk = () =>
    new Disk()
      .entry(0, 0, 0xee, 1, last)
      .gpt(512, 1, last, 2, 2048, 6143)
      .gpt(512, last, 1, last - 4, 2048, 6143)
      .put(2048, volume);
  expect(disk().open()).toMatchObject({
    table: 'gpt',
    parts: [[1, 2048, 4096]],
    types: ['EBD0A0A2-B9E5-4433-87C0-68B6B72699C7'],
    fs: ['fat12'],
    notes: [],
  });
  expect(disk().put(1, Buffer.alloc(512)).open()).toMatchObject({
    parts: [[1, 2048, 4096]],
    notes: ['gptBackup'],
  });
  const differs = disk().gpt(512, last, 1, last - 4, 2048, 5000);
  expect(differs.open().notes).toEqual(['gptDiffers']);
  const damaged = new Disk()
    .entry(0, 0, 0xee, 1, last)
    .gpt(512, 1, last, 2, 2048, 6143);
  damaged.bytes[2 * 512 + 57] = 1; // 이름만 바꿔 검사값이 어긋남
  expect(damaged.open()).toMatchObject({
    parts: [[1, 2048, 4096]],
    notes: ['gptChecksum'],
  });
  expect(new Disk().entry(0, 0, 0xee, 1, last).open()).toMatchObject({
    table: 'mbr',
    notes: ['gptMissing'],
  });
});

it('GPT: 4K 섹터', () => {
  const disk = new Disk()
    .entry(0, 0, 0xee, 1, 2047)
    .gpt(4096, 1, 2047, 2, 256, 767)
    .put(2048, volume);
  expect(disk.open()).toMatchObject({ table: 'gpt', parts: [[1, 2048, 4096]] });
});

it('MBR로 다시 나눈 디스크에 남은 옛 GPT는 따르지 않고 알림', () => {
  const disk = new Disk()
    .entry(0, 0, 0x06, 2048, 100)
    .gpt(512, 1, 16383, 2, 5000, 9000);
  expect(disk.open()).toMatchObject({
    table: 'mbr',
    parts: [[1, 2048, 100]],
    notes: ['gptIgnored'],
  });
});

it('옛 볼륨의 흔적이 있어도 파티션을, 둘 다 진짜면 둘 다', () => {
  for (const [sector, mark] of [
    [1, 'LABELONE'],
    [2, 'H+\0\x04'],
  ] as const) {
    const disk = new Disk()
      .put(2048, volume)
      .entry(0, 0, 0x06, 2048, 4096)
      .put(sector, mark);
    expect(disk.open()).toMatchObject({
      table: 'mbr',
      fs: ['fat12'],
      notes: [],
    });
  }
  const both = new Disk()
    .put(0, volume)
    .put(8192, volume)
    .entry(0, 0, 0x06, 8192, 4096);
  expect(both.open()).toMatchObject({
    fs: ['fat12', 'fat12'],
    notes: ['volumeAndPartitions'],
  });
  const unknown = new Disk().entry(0, 0, 0x06, 2048, 100).put(1, 'LABELONE');
  expect(unknown.open()).toMatchObject({
    kinds: ['LVM', undefined],
    notes: ['volumeAndPartitions'],
  });
});

it('잘린 볼륨은 그렇다고', () => {
  const disk = new Disk(volume.length).put(0, volume);
  expect(disk.open()).toMatchObject({ table: 'none', notes: [] });
  disk.bytes = disk.bytes.subarray(0, 1000 * 512);
  expect(disk.open().notes).toEqual(['partitionCut']);
});

it('잘려서 열리지 않는 APFS도 잘렸다고', () => {
  const disk = new Disk(MB);
  // 컨테이너 머리: 블록 4096바이트가 5120개
  disk.put(0, `${'\0'.repeat(32)}NXSB`);
  disk.bytes.writeUInt32LE(4096, 36);
  disk.bytes.writeBigUInt64LE(5120n, 40);
  expect(disk.open()).toMatchObject({
    kinds: ['APFS'],
    notes: ['partitionCut'],
  });
});
