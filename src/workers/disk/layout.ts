/**
 * 파티션 표
 *
 * 엔진(The Sleuth Kit)은 온전한 디스크만 읽음: 이미지가 잘렸거나 표가 조금만 망가져도 하나도 보여 주지 않고,
 * 종류를 지워 숨긴 파티션이나 두 표가 다른 것은 알리지 않음 → 표의 항목을 여기서 읽고, 엔진만 찾은 것이 있으면 더함
 */
import type {
  DiskNote,
  DiskPartition,
} from '@/types/worker/analysis.worker.types';
import { EngineError, type Engine } from './engine';

type Read = (offset: number, length: number) => Uint8Array;

interface TableAnswer {
  parts: { start: number; size: number; flags: number; desc: string }[];
}

const SECTOR = 512;
const ALLOCATED = 1;
const ascii = (b: Uint8Array, from: number, to: number) =>
  String.fromCharCode(...b.subarray(from, to));
const u16 = (b: Uint8Array, at: number) => b[at] | (b[at + 1] << 8);

/** 엔진이 읽지 못하는 볼륨의 이름 (화면에 "지원하지 않는 파일시스템 (XFS)"처럼) */
export function volumeKind(b: Uint8Array): string {
  if (b.length < 2048) return '';
  if (
    ascii(b, 3, 11) === '-FVE-FS-' ||
    // 이동식 드라이브(BitLocker To Go)는 겉이 FAT32처럼 보이고 이 식별자로만 구별됨
    ascii(b, 424, 432) === '\x3b\xd6\x67\x49\x29\x2e\xd8\x4a'
  )
    return 'BitLocker';
  if (ascii(b, 0, 6) === 'LUKS\xba\xbe') return 'LUKS';
  if (ascii(b, 3, 11) === 'EXFAT   ') return 'exFAT';
  if (ascii(b, 3, 11) === 'NTFS    ') return 'NTFS';
  if (ascii(b, 32, 36) === 'NXSB') return 'APFS';
  if (['H+', 'HX'].includes(ascii(b, 1024, 1026))) return 'HFS+';
  if (ascii(b, 0, 4) === 'XFSB') return 'XFS';
  if (ascii(b, 512, 520) === 'LABELONE') return 'LVM';
  if (u16(b, 1080) === 0xef53) return 'ext';
  return '';
}

const encrypted = (kind: string) => kind === 'BitLocker' || kind === 'LUKS';

/** 엔진의 이름 → 화면의 이름 (ICE가 폴더를 보여 줄 수 있는 것만) */
const FILESYSTEMS: Record<string, string> = {
  fat12: 'fat12',
  fat16: 'fat16',
  fat32: 'fat32',
  exfat: 'exfat',
  ntfs: 'ntfs',
};

export interface Layout {
  table: string;
  partitions: DiskPartition[];
  notes: DiskNote[];
}

export function readLayout(
  engine: Engine,
  image: number,
  size: number,
  read: Read
): Layout {
  const notes = new Set<DiskNote>();

  /** 이 자리의 볼륨 (암호화된 것을 겉모습의 FAT으로 열지 않게 먼저 봄) */
  const detect = (start: number) => {
    const kind = volumeKind(read(start, 2048));
    if (encrypted(kind)) return { fs: '', kind, encrypted: true };
    try {
      const { fs, lastBlock, lastInImage, block, cluster } = engine.call<{
        fs: string;
        lastBlock: number;
        lastInImage: number;
        block: number;
        cluster: number;
      }>('volume', image, start);
      if (FILESYSTEMS[fs])
        return {
          fs: FILESYSTEMS[fs],
          kind: '',
          // 클러스터가 되지 못하는 끝의 자투리는 없어도 빠지는 것이 없음
          cut: (lastBlock - lastInImage) * block >= Math.max(cluster, 2),
        };
      return { fs: '', kind: kind || fs };
    } catch (error) {
      if (!(error instanceof EngineError)) throw error;
      return { fs: '', kind };
    }
  };
  type Probe = ReturnType<typeof detect>;
  // 같은 자리를 여러 번 물으므로 한 번만 열어 봄
  const probed = new Map<number, Probe>();
  const probe = (start: number): Probe => {
    let found = probed.get(start);
    if (!found) probed.set(start, (found = detect(start)));
    return found;
  };
  const known = (p: Probe) => !!p.fs || !!p.kind;

  /** 엔진이 읽은 표에만 있는 파티션을 더함 */
  const merge = (parts: DiskPartition[], sector: number, gpt: boolean) => {
    let answer: TableAnswer;
    try {
      answer = engine.call('partitions', image, sector, +gpt);
    } catch (error) {
      if (!(error instanceof EngineError)) throw error;
      return parts;
    }
    let index = Math.max(4, ...parts.map((p) => p.index));
    for (const { flags, start, size, desc } of answer.parts) {
      const type = parseInt(/0x(\w+)/.exec(desc)?.[1] ?? '', 16);
      // 종류가 0인 빈 항목까지 주므로 뺌 (볼륨이 있으면 이미 넣었음)
      if (!(flags & ALLOCATED) || type === 0) continue;
      if (!parts.some((p) => p.start === start))
        parts.push({
          index: ++index,
          start,
          size,
          type: gpt ? '' : hexType(type),
          fs: '',
        });
    }
    return parts;
  };
  const isVolume = (start: number) => start < size && known(probe(start));
  const anyKnown = (parts: DiskPartition[]) =>
    parts.some((p) => isVolume(p.start));

  const mbr = tableAt(read, 0);
  // GPT 디스크라는 표시(0xEE)가 없으면 MBR을 따름: 다시 나눈 디스크에는 옛 GPT가 지워지지 않고 남음
  const useMbr =
    !!mbr?.some((e) => e.type && e.size) && !mbr.some((e) => e.type === 0xee);
  const gpt = readGpt(read, size);

  let table = '';
  let parts: DiskPartition[] = [];
  if (mbr && (useMbr || !gpt)) {
    let sector = SECTOR;
    let found = readMbr(read, size, sector, isVolume);
    // 섹터 크기는 적히지 않음: 4K로 보아야만 볼륨이 나오면 4K로 봄
    if (!anyKnown(found.parts)) {
      const large = readMbr(read, size, 4096, isVolume);
      if (anyKnown(large.parts)) [found, sector] = [large, 4096];
    }
    table = 'mbr';
    parts = merge(found.parts, sector, false);
    found.notes.forEach((note) => notes.add(note));
    if (mbr.some((e) => e.type === 0xee)) notes.add('gptMissing');
    if (gpt?.parts.some((g) => !parts.some((p) => p.start === g.start)))
      notes.add('gptIgnored');
  } else if (gpt) {
    table = 'gpt';
    parts = merge(gpt.parts, gpt.sector, true);
    if (gpt.note) notes.add(gpt.note);
  }

  // 맨 앞이 곧바로 볼륨이면 파티션 표가 없는 볼륨 이미지 (FAT 부트 섹터도 끝이 55AA라 MBR로 읽힐 수 있으므로
  // 파티션 표가 가리키는 자리에 정말 볼륨이 있는지로 가름)
  parts = parts.filter((p) => p.start !== 0);
  const whole = probe(0);
  const inside = anyKnown(parts);
  // 0번 섹터가 아니라 그 뒤의 표시로 알아낸 것은 옛 흔적일 수 있음
  const stale =
    !whole.fs &&
    ['ext', 'LVM', 'HFS+'].includes(whole.kind) &&
    parts.length > 0;
  const volume: DiskPartition = { index: 0, start: 0, size, type: '', fs: '' };
  if (known(whole) && !inside && !stale) {
    table = 'none';
    parts = [volume];
    notes.clear();
  } else if (whole.fs || (stale && !inside)) {
    parts = [volume, ...parts];
    notes.add('volumeAndPartitions');
  }
  if (!table) throw new EngineError('no partition table or known filesystem');

  const out: DiskPartition[] = [];
  for (const p of parts) {
    if (p.start >= size) {
      notes.add('partitionOutside');
      continue;
    }
    if (p.size > size - p.start) {
      notes.add('partitionCut');
      p.size = size - p.start;
    }
    const found = probe(p.start);
    p.fs = found.fs;
    if (found.kind) p.kind = found.kind;
    if (found.encrypted) p.encrypted = true;
    if (found.cut) notes.add('partitionCut');
    if (p.fs) {
      const also = otherKind(read, p.start);
      if (also) p.also = also;
    }
    out.push(p);
  }
  return { table, partitions: out, notes: [...notes] };
}

/** 이미 알아낸 것 말고 다른 파일시스템의 흔적 (다시 포맷했으면 보이는 것이 옛것일 수 있음) */
function otherKind(read: Read, start: number): string {
  const b = read(start, 2048);
  if (b.length < 2048) return '';
  if (u16(b, 1080) === 0xef53) return 'ext';
  if (['H+', 'HX'].includes(ascii(b, 1024, 1026))) return 'HFS+';
  // UFS1은 8KB, UFS2는 64KB에 머리가 있고 표시는 그 1372번째 (엔디언은 만든 컴퓨터에 따름)
  for (const [at, magic] of [
    [8192, 0x011954],
    [65536, 0x19540119],
  ]) {
    const m = read(start + at + 1372, 4);
    if (m.length < 4) continue;
    const view = new DataView(m.buffer, m.byteOffset, 4);
    if ([view.getUint32(0), view.getUint32(0, true)].includes(magic))
      return 'UFS';
  }
  return '';
}

const hexType = (type: number) =>
  `0x${(type || 0).toString(16).padStart(2, '0').toUpperCase()}`;

/* ---------- MBR ---------- */

interface TableEntry {
  type: number;
  start: number;
  size: number;
}

/** MBR·EBR의 항목 넷 (끝의 표시가 없거나, 부팅 표시가 말이 안 되면 표가 아님) */
function tableAt(read: Read, offset: number): TableEntry[] | undefined {
  const b = read(offset, SECTOR);
  if (b.length < SECTOR || b[510] !== 0x55 || b[511] !== 0xaa) return undefined;
  const view = new DataView(b.buffer, b.byteOffset, b.length);
  const at = [446, 462, 478, 494];
  if (at.some((i) => b[i] !== 0 && b[i] !== 0x80)) return undefined;
  return at.map((i) => ({
    type: b[i + 4],
    start: view.getUint32(i + 8, true),
    size: view.getUint32(i + 12, true),
  }));
}

const isExtended = (type: number) => [0x05, 0x0f, 0x85].includes(type);

/** 주 파티션은 1~4번, 확장 파티션 안의 논리 드라이브는 5번부터 (리눅스와 같음) */
function readMbr(
  read: Read,
  size: number,
  sector: number,
  isVolume: (start: number) => boolean
): { parts: DiskPartition[]; notes: DiskNote[] } {
  const parts: DiskPartition[] = [];
  const notes: DiskNote[] = [];
  let logical = 5;
  const add = (index: number, base: number, e: TableEntry) => {
    const start = base + e.start * sector;
    // 종류를 0(빈 항목)으로 바꿔 숨겼지만 그 자리에 볼륨이 있으면 보여 줌
    if (!e.size || (!e.type && (!e.start || !isVolume(start)))) return false;
    parts.push({
      index,
      start,
      size: e.size * sector,
      type: hexType(e.type),
      fs: '',
    });
    return true;
  };
  tableAt(read, 0)?.forEach((e, slot) => {
    if (!isExtended(e.type)) {
      add(slot + 1, 0, e);
      return;
    }
    // 이 표 안의 자리는 이 표에서, 다음 표의 자리는 확장 파티션의 시작에서 셈
    // 항목은 네 칸 어디에나 올 수 있고 운영체제도 모두 읽으므로 다 봄
    const base = e.start * sector;
    const seen = new Set<number>();
    for (const queue = [base]; queue.length && seen.size < 1024; ) {
      const at = queue.shift()!;
      if (seen.has(at)) continue;
      seen.add(at);
      const inner = tableAt(read, at);
      if (!inner) {
        notes.push(at >= size ? 'partitionOutside' : 'extendedDamaged');
        continue;
      }
      for (const next of inner) {
        if (isExtended(next.type)) {
          if (next.start) queue.push(base + next.start * sector);
        } else if (add(logical, at, next)) logical++;
      }
    }
  });
  return { parts, notes };
}

/* ---------- GPT ---------- */

interface GptHeader {
  other: number;
  items: Uint8Array;
  itemSize: number;
  valid: boolean;
  crc: number;
}

function gptHeader(
  read: Read,
  offset: number,
  sector: number
): GptHeader | undefined {
  const b = read(offset, SECTOR);
  if (b.length < SECTOR || ascii(b, 0, 8) !== 'EFI PART') return undefined;
  const view = new DataView(b.buffer, b.byteOffset, b.length);
  const lba = (at: number) => Number(view.getBigUint64(at, true)) * sector;
  const itemSize = view.getUint32(84, true);
  const bytes = view.getUint32(80, true) * itemSize;
  if (itemSize < 128 || bytes > 4 << 20) return undefined;
  const items = read(lba(72), bytes);
  const length = view.getUint32(12, true);
  const head = b.slice(0, Math.min(Math.max(length, 92), SECTOR));
  head.fill(0, 16, 20);
  const crc = view.getUint32(88, true);
  return {
    other: lba(32),
    items,
    itemSize,
    crc,
    valid:
      items.length === bytes &&
      crc32(head) === view.getUint32(16, true) &&
      crc32(items) === crc,
  };
}

/** 앞의 표, 망가졌으면 끝의 예비 표 (섹터가 4K인 디스크는 머리가 4096번 위치) */
function readGpt(
  read: Read,
  size: number
): { parts: DiskPartition[]; sector: number; note?: DiskNote } | undefined {
  let damaged: ReturnType<typeof readGpt>;
  for (const sector of [SECTOR, 4096]) {
    const main = gptHeader(read, sector, sector);
    if (main?.valid) {
      const other = gptHeader(read, main.other, sector);
      const differs = other?.valid && other.crc !== main.crc;
      return {
        parts: gptParts(main, sector),
        sector,
        ...(differs && { note: 'gptDiffers' as const }),
      };
    }
    let backup = gptHeader(
      read,
      Math.floor(size / sector) * sector - sector,
      sector
    );
    if (!backup?.valid && main) backup = gptHeader(read, main.other, sector);
    if (backup?.valid)
      return { parts: gptParts(backup, sector), sector, note: 'gptBackup' };
    if (main)
      damaged ??= {
        parts: gptParts(main, sector),
        sector,
        note: 'gptChecksum',
      };
  }
  return damaged;
}

function gptParts({ items, itemSize }: GptHeader, sector: number) {
  const parts: DiskPartition[] = [];
  for (let i = 0; (i + 1) * itemSize <= items.length; i++) {
    const e = items.subarray(i * itemSize, i * itemSize + 128);
    const view = new DataView(e.buffer, e.byteOffset, 128);
    const first = Number(view.getBigUint64(32, true));
    const last = Number(view.getBigUint64(40, true));
    if (!e.subarray(0, 16).some(Boolean) || last < first || last >= 2 ** 50)
      continue;
    // GUID의 앞 세 부분은 리틀 엔디언
    const hex = (from: number, to: number, reverse = false) => {
      const part = [...e.subarray(from, to)].map((v) =>
        v.toString(16).padStart(2, '0')
      );
      return (reverse ? part.reverse() : part).join('').toUpperCase();
    };
    const label = new TextDecoder('utf-16le')
      .decode(e.subarray(56, 128))
      .split('\0')[0];
    parts.push({
      index: i + 1,
      start: first * sector,
      size: (last - first + 1) * sector,
      type: [
        hex(0, 4, true),
        hex(4, 6, true),
        hex(6, 8, true),
        hex(8, 10),
        hex(10, 16),
      ].join('-'),
      fs: '',
      ...(label && { label }),
    });
  }
  return parts;
}

export function crc32(b: Uint8Array): number {
  let crc = ~0;
  for (const v of b) {
    crc ^= v;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return ~crc >>> 0;
}
