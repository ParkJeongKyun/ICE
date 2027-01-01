import type {
  DiskEntry,
  DiskQuery,
  DiskQueryResult,
  DiskQueryRow,
} from '@/types/worker/analysis.worker.types';
import { entryTimes, isDateOnly, TIME_KEYS, plain } from '@/utils/diskImage';
import type { TimeZoneMode } from '@/utils/formatters';
import { isPicture } from '@/utils/pictures';

/** 색인에 담는 가장 많은 항목 수 (이보다 많으면 워커 메모리가 모자랄 수 있음) */
const MAX_INDEXED = 2_000_000;
/** 경로 글자 수의 합도 (조작된 이미지는 적은 항목으로도 아주 긴 경로를 만들 수 있음) */
const MAX_PATH_CHARS = 500_000_000;
const DAY = 86_400_000;

/**
 * 이름 찾기: 들어 있는 글자로, *나 ?가 있으면 이름 전체의 모양으로 (*.jpg)
 * /가 있으면 이름 대신 경로에서 찾음
 */
export function nameMatcher(text: string): (entry: DiskEntry) => boolean {
  const q = plain(text.trim());
  if (!q) return () => true;
  const of = (e: DiskEntry) => plain(q.includes('/') ? e.path : e.name);
  if (!/[*?]/.test(q)) return (e) => of(e).includes(q);
  const pattern = letters(q);
  return (e) => glob(pattern, letters(of(e)));
}

// 이모지처럼 두 칸을 쓰는 글자도 ? 하나에 맞게
const letters = (s: string): ArrayLike<string> =>
  /[\ud800-\udfff]/.test(s) ? [...s] : s;

/** 이름 전체가 모양과 맞는지 (정규식은 *가 여럿이면 되짚느라 끝없이 걸릴 수 있어 직접 맞춤) */
function glob(pattern: ArrayLike<string>, name: ArrayLike<string>) {
  let p = 0;
  // 마지막 * 의 자리와, 그 *가 여기까지 삼킨 것으로 치는 자리
  let star = -1;
  let from = 0;
  for (let n = 0; n < name.length; ) {
    if (pattern[p] === '*') {
      star = p++;
      from = n;
    } else if (pattern[p] === '?' || pattern[p] === name[n]) {
      p++;
      n++;
    } else if (star >= 0) {
      p = star + 1;
      n = ++from;
    } else return false;
  }
  while (pattern[p] === '*') p++;
  return p === pattern.length;
}

const KINDS: Record<DiskQuery['kind'], (e: DiskEntry) => boolean> = {
  all: () => true,
  file: (e) => !e.dir,
  folder: (e) => e.dir,
  picture: isPicture,
  deleted: (e) => !!e.deleted,
  encrypted: (e) => !!e.encrypted,
  mismatch: (e) => !!e.mismatch,
};

/**
 * 늘어놓을 때 쓰는 시각: 시간대가 없는 시각(FAT)은 보고 있는 시간대의 시각으로 침
 * (화면에 보이는 시각의 순서와 같게)
 */
const instant = (
  ms: number,
  local: boolean | undefined,
  zone: TimeZoneMode
) => {
  if (!local || zone === 'utc') return ms;
  const d = new Date(ms);
  return new Date(
    d.getUTCFullYear(),
    d.getUTCMonth(),
    d.getUTCDate(),
    d.getUTCHours(),
    d.getUTCMinutes(),
    d.getUTCSeconds(),
    d.getUTCMilliseconds()
  ).getTime();
};

/** 시각순으로 늘어놓은 사건들 (사건 하나: 항목 하나의 같은 시각들) */
interface Events {
  key: string;
  at: Float64Array;
  item: Uint32Array;
  /** 어느 시각들인지 (TIME_KEYS의 자리마다 1비트) */
  mask: Uint16Array;
  /** 항목마다 사건이 있는지 */
  timed: Uint8Array;
}

/** 찾은 줄들 (items나 events의 자리) */
interface Found {
  rows: Uint32Array;
  local: boolean;
  omitted: number;
  bytes: number;
}

/**
 * 이미지 하나의 모든 항목 (디스크 워커 안에 있음)
 * 화면은 보이는 줄만 받아 가므로 파일이 수십만 개여도 멈추지 않음
 */
export class DiskIndex {
  readonly version = crypto.randomUUID();
  private items: { partition: number; entry: DiskEntry }[] = [];
  private events: Events | null = null;
  // 마지막 결과 (스크롤하며 이어서 받아 갈 때 다시 찾지 않게)
  private last: ({ key: string } & Found) | null = null;
  private pathChars = 0;
  /** 너무 많아 일부를 담지 못함 */
  capped = false;
  /** 읽지 못한 폴더 수 */
  unread = 0;
  /** 확장자 검사를 하지 못한 파일 수 */
  unchecked = 0;

  constructor(private readonly max = MAX_INDEXED) {}

  get size() {
    return this.items.length;
  }

  add(partition: number, entries: DiskEntry[]) {
    for (const entry of entries) {
      this.pathChars += entry.path.length;
      if (this.items.length >= this.max || this.pathChars > MAX_PATH_CHARS) {
        this.capped = true;
        return;
      }
      this.items.push({ partition, entry });
    }
  }

  query(q: DiskQuery, offset: number, limit: number): DiskQueryResult {
    const key = JSON.stringify(q);
    if (this.last?.key !== key)
      this.last = {
        key,
        ...(q.view === 'timeline' ? this.timeline(q) : this.search(q)),
      };
    const { rows, local, omitted, bytes } = this.last;
    const out: DiskQueryRow[] = [];
    const end = Math.min(rows.length, offset + limit);
    for (let i = offset; i < end; i++) {
      const at = rows[q.desc ? rows.length - 1 - i : i];
      if (q.view === 'search') {
        out.push(this.items[at]);
        continue;
      }
      const { item, mask } = this.events!;
      const row = this.items[item[at]];
      const keys = TIME_KEYS.filter((_, bit) => mask[at] & (1 << bit));
      out.push({
        ...row,
        event: {
          ms: entryTimes(row.entry).find((t) => t.key === keys[0])!.ms,
          keys,
        },
      });
    }
    return {
      total: rows.length,
      local,
      omitted,
      bytes,
      unread: this.unread,
      unchecked: this.unchecked,
      version: this.version,
      ...(this.capped && { cappedAt: this.size }),
      rows: out,
    };
  }

  private matching(q: DiskQuery) {
    const named = nameMatcher(q.text);
    const kind = KINDS[q.kind];
    const { under } = q;
    const folder = under && `${under.path.replace(/\/$/, '')}/`;
    return (i: number) => {
      const { entry, partition } = this.items[i];
      if (
        under &&
        (partition !== under.partition || !entry.path.startsWith(folder!))
      )
        return false;
      return kind(entry) && named(entry);
    };
  }

  private search(q: DiskQuery): Found {
    const match = this.matching(q);
    const found: number[] = [];
    let local = false;
    let bytes = 0;
    for (let i = 0; i < this.items.length; i++)
      if (match(i)) {
        found.push(i);
        const { entry } = this.items[i];
        local ||= !!entry.local;
        if (!entry.dir && !entry.hole) bytes += entry.size;
      }
    const { sort } = q;
    const entry = (i: number) => this.items[i].entry;
    // 위치순은 읽은 순서 그대로 (폴더마다 모여 있음)
    if (sort === 'name') {
      const { compare } = new Intl.Collator(undefined, { numeric: true });
      found.sort((a, b) => compare(entry(a).name, entry(b).name) || a - b);
    } else if (sort !== 'path') {
      // 모르는 시각은 맨 앞에
      const value = Float64Array.from(found, (i) => {
        const v = entry(i)[sort!];
        return v === undefined
          ? -Infinity
          : sort === 'size'
            ? v
            : instant(v, entry(i).local, q.timeZone);
      });
      const order = Uint32Array.from(found, (_, n) => n).sort((a, b) =>
        value[a] === value[b] ? a - b : value[a] - value[b]
      );
      return { rows: order.map((n) => found[n]), local, omitted: 0, bytes };
    }
    return { rows: Uint32Array.from(found), local, omitted: 0, bytes };
  }

  private timeline(q: DiskQuery): Found {
    const { at, item, mask, timed } = this.sortedEvents(
      !!q.nameTimes,
      q.timeZone
    );
    // 기간의 처음과 끝 (at은 시각순)
    const first = (ms: number) => {
      let lo = 0;
      let hi = at.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (at[mid] < ms) lo = mid + 1;
        else hi = mid;
      }
      return lo;
    };
    // 날짜만 아는 시각(FAT 접근)은 그날 언제인지 모르므로, 그날이 기간과 하루라도 겹치면 넣음
    const { from = -Infinity, to = Infinity } = q;
    const start = first(from - DAY + 1);
    const end = Math.max(start, first(to));
    const match = this.matching(q);
    // 항목마다 사건이 여럿이므로 한 번만 확인 (1: 맞음, 2: 아님)
    const known = new Uint8Array(this.items.length);
    const matches = (n: number) => (known[n] ||= match(n) ? 1 : 2) === 1;
    const rows = new Uint32Array(end - start);
    let count = 0;
    let local = false;
    for (let i = start; i < end; i++) {
      const n = item[i];
      if (at[i] < from && !this.dateOnly(n, mask[i])) continue;
      if (!matches(n)) continue;
      rows[count++] = i;
      local ||= !!this.items[n].entry.local;
    }
    let omitted = 0;
    for (let n = 0; n < this.items.length; n++)
      if (!timed[n] && !this.items[n].entry.dir && matches(n)) omitted++;
    return { rows: rows.slice(0, count), local, omitted, bytes: 0 };
  }

  private dateOnly(n: number, mask: number) {
    const { entry } = this.items[n];
    return (
      mask === 1 << TIME_KEYS.indexOf('accessed') &&
      isDateOnly('accessed', entry.accessed!, entry.local)
    );
  }

  /** 모든 항목의 시각을 한 번만 늘어놓음 (ADS는 파일의 시각을 되풀이하므로 뺌) */
  private sortedEvents(nameTimes: boolean, zone: TimeZoneMode): Events {
    const key = `${nameTimes}|${zone}`;
    if (this.events?.key === key) return this.events;
    const at: number[] = [];
    const item: number[] = [];
    const mask: number[] = [];
    const timed = new Uint8Array(this.items.length);
    this.items.forEach(({ entry }, n) => {
      if (entry.ads) return;
      // 적힌 값이 같은 시각끼리 한 줄로 (날짜만 아는 시각은 0시의 다른 시각과 묶지 않음)
      const lines = new Map<number | string, number>();
      for (const { key, ms } of entryTimes(entry)) {
        if (!nameTimes && key.startsWith('name')) break;
        const bit = 1 << TIME_KEYS.indexOf(key);
        const same = isDateOnly(key, ms, entry.local) ? key : ms;
        const line = lines.get(same);
        if (line !== undefined) {
          mask[line] |= bit;
          continue;
        }
        lines.set(same, at.length);
        at.push(instant(ms, entry.local, zone));
        item.push(n);
        mask.push(bit);
        timed[n] = 1;
      }
    });
    const order = Uint32Array.from(at, (_, i) => i).sort(
      (a, b) => at[a] - at[b] || a - b
    );
    this.events = {
      key,
      at: Float64Array.from(order, (i) => at[i]),
      item: Uint32Array.from(order, (i) => item[i]),
      mask: Uint16Array.from(order, (i) => mask[i]),
      timed,
    };
    return this.events;
  }
}
