/** 디스크의 자리가 어느 파일의 것인지: 모든 파일을 훑으며 찾음 (디스크 전체에서 내용을 찾은 뒤) */
import type {
  DiskExtent,
  DiskHardFile,
  DiskOwner,
  DiskSpot,
} from '@/types/worker/analysis.worker.types';
import { EngineError } from './engine';
import type { DiskImage } from './image';
import { entryOf, type Item } from './volume';
import { Walker } from './walk';

/** 이보다 큰 압축 파일은 읽지 않은 것으로 셈 (조작된 크기로 끝없이 읽지 않게) */
const MAX_PACKED = 2 ** 40;
/** 한 번에 보는 항목 수 */
const CHUNK = 500;

interface Hit {
  offset: number;
  index: number;
}

/** 조각들 안에 든 자리와 그 파일 안 위치 */
function eachHit(
  extents: DiskExtent[],
  hits: Hit[],
  visit: (hit: Hit, at: number) => void
) {
  let at = 0;
  for (const { offset, length, zero } of extents) {
    if (!zero) {
      let low = 0;
      let high = hits.length;
      while (low < high) {
        const mid = (low + high) >> 1;
        if (hits[mid].offset < offset) low = mid + 1;
        else high = mid;
      }
      for (; low < hits.length && hits[low].offset < offset + length; low++)
        visit(hits[low], at + hits[low].offset - offset);
    }
    at += length;
  }
}

/** 이어지지 않는 조각이 만나는 파일 안 위치 */
function jointsOf(extents: DiskExtent[]): number[] {
  const out: number[] = [];
  let at = 0;
  extents.forEach((e, i) => {
    const last = extents[i - 1];
    if (last && (last.zero || e.zero || last.offset + last.length !== e.offset))
      out.push(at);
    at += e.length;
  });
  return out;
}

/** 작을수록 믿을 만함: 지금 파일의 내용 → 그 파일의 레코드 → 남은 자리·압축된 바이트 → 지워진 파일 → $MFT 자체 */
function rankOf(it: Item, where: Partial<DiskOwner>): number {
  if (it.id === '0' && !it.ads && !where.inRecord) return 40;
  return (
    (where.inRecord ? 1 : where.slack || where.packed ? 2 : 0) +
    (it.deleted ? 10 : 0) +
    (it.overwritten ? 5 : 0)
  );
}

export class Locator {
  readonly spots: DiskSpot[];
  owners: DiskOwner[] = [];
  hard: DiskHardFile[] = [];
  /** 내용의 자리를 알 수 없어 확인하지 못한 파일의 수 */
  unread = 0;
  private walk: Walker;
  private hits = new Map<number, Hit[]>();
  /** NTFS: MFT 레코드 번호 → 그 레코드 안의 자리들 */
  private records = new Map<number, { size: number; at: Map<number, Hit[]> }>();
  private best: number[];
  /** 하드 링크로 이름이 여럿이어도 내용은 한 번만 */
  private seen = new Set<string>();
  private pending: Item[] = [];
  private partition = 0;

  constructor(
    private image: DiskImage,
    offsets: number[],
    private wantHard: boolean
  ) {
    this.walk = new Walker(image);
    this.best = offsets.map(() => Infinity);
    this.spots = offsets.map((offset, index) => {
      const spot = this.spot(offset);
      const at = image.layout.partitions.find(
        (p) => p.index === spot.partition
      );
      // 읽을 수 없는 파티션의 자리는 주인을 찾을 수 없음 (쓰임만 '알 수 없음'으로, 나머지 자리는 그대로 찾음)
      if (at?.fs) {
        // APFS는 한 자리를 여러 볼륨이 함께 씀: 모두에서 주인을 찾음
        for (const p of image.layout.partitions) {
          if (p.start !== at.start || !p.fs) continue;
          const hits = this.hits.get(p.index) ?? [];
          hits.push({ offset, index });
          this.hits.set(p.index, hits);
        }
      }
      return spot;
    });
    for (const hits of this.hits.values())
      hits.sort((a, b) => a.offset - b.offset);
    for (const p of image.layout.partitions)
      if (p.fs === 'ntfs') this.findRecords(p.index);
  }

  get failed() {
    return this.walk.failed;
  }

  /**
   * 자리가 든 파티션과 쓰임. 겹치면 읽을 수 있는 것 가운데 가장 작은 것
   * (암호화된 APFS 볼륨이나 남아 있는 옛 파티션 표의 칸이 같은 자리의 읽을 수 있는 볼륨을 가리지 않게)
   */
  private spot(offset: number): DiskSpot {
    const all = this.image.layout.partitions.filter(
      (p) => offset >= p.start && offset < p.start + p.size
    );
    const p = all.sort((a, b) => +!a.fs - +!b.fs || a.size - b.size)[0];
    if (!p) return { partition: -1, use: 'outside' };
    if (!p.fs) return { partition: p.index, use: 'unknown' };
    // 같은 자리를 읽을 수 없는 볼륨(암호화된 APFS 볼륨)도 함께 쓰면, 이 볼륨에서 파일이 아니라고 해도
    // 그 볼륨의 파일일 수 있으므로 모르는 것으로
    const shared = all.some(
      (q) => !q.fs && q.start === p.start && q.size === p.size
    );
    try {
      const { result, damaged, past } = this.image.guard(() =>
        this.image.volume(p.index).usage(offset)
      );
      // 사용 여부를 적은 곳이 손상됐거나 잘렸으면 '빈 자리'로 보이므로 모르는 것으로
      return {
        partition: p.index,
        use: damaged || past || shared ? 'unknown' : result,
      };
    } catch (error) {
      if (!(error instanceof EngineError)) throw error;
      return { partition: p.index, use: 'unknown' };
    }
  }

  private mft(partition: number) {
    const volume = this.image.volume(partition);
    const it = volume.find('/$MFT');
    // 마지막 번호는 엔진이 더한 고아 폴더
    return {
      extents: volume.extents(it) ?? [],
      size: Math.round(it.size / volume.info.last),
    };
  }

  private findRecords(partition: number) {
    try {
      const { result } = this.image.guard(() => this.mft(partition));
      const at = new Map<number, Hit[]>();
      eachHit(result.extents, this.hits.get(partition) ?? [], (hit, offset) => {
        const id = Math.floor(offset / result.size);
        at.set(id, [...(at.get(id) ?? []), hit]);
      });
      this.records.set(partition, { size: result.size, at });
    } catch (error) {
      if (!(error instanceof EngineError)) throw error;
    }
  }

  /** 다음 항목들을 봄 (끝났으면 거짓) */
  next(): boolean {
    if (!this.pending.length) {
      const step = this.walk.next();
      if (!step) return false;
      this.pending = step.items;
      this.partition = step.partition;
    }
    const items = this.pending.slice(0, CHUNK);
    this.pending = this.pending.slice(CHUNK);
    for (const it of items)
      try {
        this.visit(it);
      } catch (error) {
        if (!(error instanceof EngineError)) throw error;
        this.unread++;
      }
    return true;
  }

  private own(it: Item, hit: Hit, where: Partial<DiskOwner>) {
    const rank = rankOf(it, where);
    if (rank >= this.best[hit.index]) return;
    this.best[hit.index] = rank;
    this.owners.push({
      hit: hit.index,
      partition: this.partition,
      entry: entryOf(it),
      offset: 0,
      ...where,
      rank,
    });
  }

  private visit(it: Item) {
    const { image, partition } = this;
    const hits = this.hits.get(partition) ?? [];
    if (it.id && !it.ads && it.elsewhere !== 'place')
      for (const hit of this.records.get(partition)?.at.get(+it.id) ?? [])
        this.own(it, hit, { inRecord: true });
    if (
      it.dir ||
      (it.elsewhere && !it.torn) ||
      (!hits.length && (!this.wantHard || !it.size))
    )
      return;
    const volume = image.volume(partition);
    const { extents, owned } = image.guard(() => ({
      extents: volume.extents(it.torn ? { ...it, elsewhere: undefined } : it),
      owned: volume.owned(it),
    })).result;
    const mine = new Set<number>();
    eachHit(extents ?? [], hits, (hit, offset) => {
      mine.add(hit.index);
      this.own(it, hit, { offset });
    });
    const packed = !extents && owned.length > 0;
    if (!it.deleted || packed)
      eachHit(owned, hits, (hit) => {
        if (!mine.has(hit.index))
          this.own(it, hit, packed ? { packed } : { slack: true });
      });
    if (!this.wantHard || !it.size) return;
    // 자리를 아는 데까지만 봄
    if (it.torn) {
      this.unread++;
      return;
    }
    // WOF는 압축한 내용이 레코드 안에 들 만큼 작을 수도 있음
    const joints =
      packed || it.wof
        ? undefined
        : extents
          ? jointsOf(extents)
          : // 레코드 안에 든 것과 2352바이트 CD: NTFS가 아니면 내용 전체를 봄
            volume.info.fs === 'ntfs'
            ? this.fixups(it)
            : undefined;
    if (joints && !joints.length) return;
    const key = it.id && `${partition}|${it.id}|${it.ads ? it.name : ''}`;
    if (key) {
      if (this.seen.has(key)) return;
      this.seen.add(key);
    }
    if (it.size > MAX_PACKED) {
      this.unread++;
      return;
    }
    this.hard.push({
      partition,
      entry: entryOf(it),
      ...(joints && { joints }),
      size: packed ? volume.storedSize(it) : it.size,
    });
  }

  /**
   * MFT 레코드 안의 작은 파일: 섹터마다 끝 2바이트가 다른 값으로 바뀌어 적혀 있어(fixup) 거기 걸친 내용은 디스크에서 찾을 수 없음
   * 내용이 레코드의 어디에 있는지는 내용으로 찾음
   */
  private fixups(it: Item): number[] {
    const { image, partition } = this;
    const { extents, size, mft } = image.guard(() => ({
      ...this.mft(partition),
      mft: image.volume(partition).find('/$MFT'),
    })).result;
    const record = new Uint8Array(size);
    if (
      !extents.length ||
      image.read(partition, mft, it.inode * size, record) < size
    )
      throw new EngineError('file record could not be read');
    const content = new Uint8Array(Math.min(it.size, size));
    image.read(partition, it, 0, content);
    const swapped = (at: number) => at % 512 >= 510;
    for (let from = 0; from + content.length <= size; from += 8) {
      if (!content.every((v, i) => swapped(from + i) || record[from + i] === v))
        continue;
      const out: number[] = [];
      for (let end = 512; end <= size; end += 512)
        for (let at = end - 2; at <= end; at++)
          if (at > from && at < from + content.length) out.push(at - from);
      return out;
    }
    // 내용이 다른 레코드에 있음: 걸친 자리를 모르므로 보지 못한 것으로
    throw new EngineError('content is not in the file record');
  }
}
