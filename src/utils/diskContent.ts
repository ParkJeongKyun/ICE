import type {
  DiskFileMatch,
  DiskHardFile,
  DiskOwner,
} from '@/types/worker/analysis.worker.types';
import {
  MAX_MATCHES,
  searchBytes,
  type BytePattern,
  type SearchFound,
  type SearchMatch,
} from './byteSearch';

/** 손상된 곳을 가려낼 때 다시 읽는 크기 (E01 조각 하나) */
const PIECE = 32 * 1024;
/** 이어지지 않는 자리가 이만큼 가까이 있으면 한 번에 읽음, 한 번에 읽는 최대 길이 */
const JOINT_GAP = 64 * 1024;
const JOINT_SPAN = 1024 * 1024;

/** 오름차순으로 놓인 값에서 v보다 큰 첫 자리 */
function firstAfter(sorted: number[], v: number) {
  let low = 0;
  let high = sorted.length;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (sorted[mid] > v) high = mid;
    else low = mid + 1;
  }
  return low;
}

/**
 * 디스크를 읽되, 손상되어 0으로 채워진 곳을 기억함
 * 큰 토막에 손상된 곳이 섞였으면 잘게 다시 읽어 어디인지 알아냄 (나머지는 그대로 찾게)
 */
export function readAround(
  readInto: (
    offset: number,
    target: Uint8Array
  ) => { read: number; damaged: boolean }
) {
  let buffer = new Uint8Array(0);
  const bad: [from: number, to: number][] = [];
  const mark = (from: number, to: number) => {
    const last = bad.at(-1);
    if (last && from <= last[1] && from >= last[0])
      last[1] = Math.max(last[1], to);
    else bad.push([from, to]);
  };
  return {
    read(offset: number, length: number) {
      if (buffer.length < length) buffer = new Uint8Array(length);
      const target = buffer.subarray(0, length);
      const { read, damaged } = readInto(offset, target);
      if (damaged)
        for (let at = offset; at < offset + read; ) {
          // 디스크의 조각 경계에 맞춰 나눔
          const end = Math.min(
            offset + read,
            (Math.floor(at / PIECE) + 1) * PIECE
          );
          const piece = readInto(at, new Uint8Array(end - at));
          if (piece.damaged) mark(at, end);
          at = end;
        }
      return target.subarray(0, read);
    },
    /** 손상된 곳에 걸치면 그 뒤의 위치 (searchBytes의 skip) */
    pastDamage: (index: number, length: number) =>
      bad.find(([from, to]) => index < to && index + length > from)?.[1],
    /** [from, to) 안의 손상된 크기 (토막끼리 겹쳐 읽은 곳을 두 번 세지 않게) */
    damagedIn(from: number, to: number) {
      const inside = bad
        .map(([a, b]) => [Math.max(a, from), Math.min(b, to)] as const)
        .filter(([a, b]) => a < b)
        .sort((x, y) => x[0] - y[0]);
      let sum = 0;
      let done = from;
      for (const [a, b] of inside) {
        sum += Math.max(0, b - Math.max(a, done));
        done = Math.max(done, b);
      }
      return sum;
    },
  };
}

/**
 * 디스크를 이어서 훑는 것으로는 다 찾을 수 없는 파일의 내용에서 찾음
 * - 압축된 파일: 풀어서 처음부터 끝까지
 * - 조각난 파일, MFT 안의 작은 파일: 이어지지 않는 자리에 걸친 것만 (나머지는 디스크에서 이미 찾음)
 * 한 토막씩 나눠 하므로 그사이 폴더를 읽거나 그만둘 수 있음
 */
export class FileFinder {
  /** 읽지 못한 파일의 수 */
  unread = 0;
  /** 최대 개수를 찾아 더 찾지 않음 */
  capped = false;
  /** 엔진이 마지막으로 알린 것 */
  engine: { done?: boolean; failed?: number; unread?: number } = {};
  private queue: DiskHardFile[] = [];
  private place = 0;
  private cursor?: number[];
  private found = 0;
  /** 보고 있는 파일에 읽지 못한 곳이 있었음 */
  private broken = false;

  constructor(
    private patterns: BytePattern[],
    private step = 4 * 1024 * 1024
  ) {}

  get wanted() {
    return this.patterns.length > 0;
  }
  get waiting() {
    return this.place < this.queue.length;
  }
  /** 다음에 볼 파일 */
  get current(): DiskHardFile | undefined {
    return this.queue[this.place];
  }

  add(files: DiskHardFile[]) {
    // 파일이 수만 개일 수 있어 인자로 펼치지 않음 (스택이 넘침)
    if (!this.capped) for (const file of files) this.queue.push(file);
  }

  run(
    millis: number,
    read: (
      file: DiskHardFile,
      offset: number,
      length: number
    ) => Uint8Array | undefined,
    /** 많아야 이만큼의 토막만 */
    steps = Infinity
  ): DiskFileMatch[] {
    const out: DiskFileMatch[] = [];
    const until = performance.now() + millis;
    while (this.waiting && steps-- > 0 && performance.now() < until) {
      const file = this.queue[this.place];
      const { partition, entry } = file;
      try {
        const { matches, next } = this.search(
          file,
          (offset, length) => {
            const bytes = read(file, offset, length);
            if (!bytes) throw new Error('DISK_READ_FAILED');
            return bytes;
          },
          MAX_MATCHES - this.found - out.length + 1
        );
        for (const match of matches) out.push({ partition, entry, match });
        this.cursor = next;
      } catch {
        this.broken = true;
        this.cursor = undefined;
      }
      if (this.found + out.length > MAX_MATCHES) {
        out.length = MAX_MATCHES - this.found;
        this.capped = true;
        this.queue = [];
        this.place = 0;
        break;
      }
      if (this.cursor) continue;
      if (this.broken) this.unread++;
      this.broken = false;
      this.place++;
    }
    this.found += out.length;
    if (!this.waiting) {
      this.queue = [];
      this.place = 0;
    }
    return out;
  }

  /** 파일의 다음 토막에서 찾음 */
  private search(
    { size, joints }: DiskHardFile,
    read: (offset: number, length: number) => Uint8Array,
    max: number
  ): SearchFound {
    const from = this.cursor ?? this.patterns.map(() => 0);
    const at = Math.min(...from);
    if (!joints)
      return searchBytes(read, size, this.patterns, {
        from,
        end: at + this.step,
        max,
      });
    // 이어지지 않는 자리에 걸친 것만: 가까이 있는 자리끼리 묶어 한 번에 읽음
    let i = firstAfter(joints, at);
    if (i === joints.length) return { matches: [] };
    const first = joints[i];
    while (
      i + 1 < joints.length &&
      joints[i + 1] - joints[i] <= JOINT_GAP &&
      joints[i + 1] - first <= JOINT_SPAN
    )
      i++;
    const longest = Math.max(...this.patterns.map((p) => p.cells.length));
    const cross = (from: number, first: number, end: number, max: number) =>
      searchBytes(read, size, this.patterns, {
        from: this.patterns.map(() => Math.max(from, first - longest + 1)),
        end,
        max,
        // 겹쳐 있는 것도 (디스크에서 찾은 것과 어느 쪽이 겹치는지 모르므로)
        overlap: true,
        skip: (index, length) => {
          const joint = joints[firstAfter(joints, index)];
          return joint < index + length ? undefined : joint - length + 1;
        },
      }).matches;
    let matches: SearchMatch[] = [];
    try {
      matches = cross(at, first, joints[i], max);
    } catch {
      // 묶음의 일부만 읽지 못한 것일 수 있으므로 자리마다 따로
      let from = at;
      for (let k = joints.indexOf(first); k <= i; k++) {
        try {
          matches.push(...cross(from, joints[k], joints[k], max));
        } catch {
          this.broken = true;
        }
        from = joints[k];
        if (matches.length >= max) break;
      }
    }
    return i + 1 < joints.length
      ? { matches, next: from.map(() => joints[i]) }
      : { matches };
  }
}

/** 한 자리의 주인이 여럿일 때 가장 믿을 만한 것 */
export const bestOwner = (owners: DiskOwner[]): DiskOwner | undefined =>
  owners.reduce<DiskOwner | undefined>(
    (best, o) => (!best || o.rank < best.rank ? o : best),
    undefined
  );
