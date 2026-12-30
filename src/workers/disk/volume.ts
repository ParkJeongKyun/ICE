/**
 * 파일시스템 하나: 엔진(The Sleuth Kit)이 준 값을 화면의 항목으로
 * 지워진 항목의 내용을 얼마나 믿을 수 있는지(덮어써짐, 위치 추정, 내용 불확실)를 여기서 정함
 */
import type {
  DiskEntry,
  DiskExtent,
} from '@/types/worker/analysis.worker.types';
import {
  EngineError,
  type AttrAnswer,
  type Engine,
  type MetaAnswer,
  type NameAnswer,
} from './engine';

/** 엔진의 상수 (tsk_fs.h) */
const ATTR = { nonresident: 2, encrypted: 0x10, packed: 0x20, recovered: 0x80 };
const RUN = { filler: 1, sparse: 2 };
const NTFS_DATA = 0x80;
const NTFS_REPARSE = 0xc0;
/** 맥의 리소스 포크, 확장 속성 */
const RESOURCE = 0x1101;
const EXTENDED = 0x1102;
const META = {
  allocated: 1,
  packed: 16,
  dir: 2,
  link: 6,
  virtual: 10,
  virtualDir: 11,
};
const NAME = { dir: 3, virtual: 10, virtualDir: 11, unallocated: 2 };
const LABEL = ' (Volume Label Entry)';
export const ORPHANS = '$OrphanFiles';
/** NTFS $Extend의 번호: 이 안의 관리용 파일은 이름 붙은 스트림에만 씀 */
const EXTEND = 11;

/** 목록의 항목과, 엔진에서 그 파일을 찾는 데 필요한 것 */
export interface Item extends DiskEntry {
  inode: number;
  /** 내용이 든 속성 (없으면 내용이 없음) */
  attr?: AttrAnswer;
  /** 내용을 다시 풀어야 하는 WOF 압축 */
  wof?: { algorithm: number; attr: AttrAnswer };
  /** 내용의 자리를 적은 블록 일부를 읽지 못함 (elsewhere도 'place') */
  torn?: boolean;
  /** 빈 자리에서 찾은 폴더: 안의 항목 */
  inside?: Item[];
}

/** 화면으로 보내는 부분만 */
export const entryOf = ({
  inode,
  attr,
  wof,
  torn,
  inside,
  ...e
}: Item): DiskEntry => e;

export interface Listing {
  items: Item[];
  partial: boolean;
}

type LiveNames = Map<
  number,
  [name: string, addr: number, seq: number, dir: boolean][]
>;

/** 빈 자리에서 찾은 것 (FAT): 볼륨을 다시 열어도 남게 이미지가 가짐 */
export interface Kept {
  items: Item[];
  /** 찾은 파일 가운데 내용을 확신할 수 없는 것 */
  doubts: Map<number, Item['doubt']>;
}

interface VolumeAnswer {
  fs: string;
  /** 블록의 자리를 세기 시작하는 곳 (HFS 안에 든 HFS+는 파티션의 시작이 아님) */
  base: number;
  /** 섹터마다 머리와 꼬리가 붙은 CD (2352바이트): 디스크의 위치로 나타내지 않고 엔진으로 읽음 */
  framed: boolean;
  root: number;
  first: number;
  last: number;
  block: number;
  /** FAT의 클러스터 (엔진의 블록은 섹터), 나머지는 블록과 같음 */
  cluster: number;
  blocks: number;
  lastBlock: number;
  lastInImage: number;
  /** 볼륨 안에서 첫 클러스터가 시작하는 자리 (FAT) */
  start: number;
  /** 폴더 항목에 번호를 매기기 시작하는 자리 (FAT, 항목은 32바이트씩) */
  entries: number;
}

/** 폴더 안 항목의 경로 (이름에 /가 있거나 .이면 비슷하게 생긴 글자로: 이름은 그대로 보임) */
export function childPath(dir: string, name: string): string {
  const safe =
    { '': '_', '.': '\u2024', '..': '\u2025' }[name] ??
    name.replaceAll('/', '\u2215');
  return dir === '/' ? `/${safe}` : `${dir}/${safe}`;
}

/** 똑같은 이름이 둘 이상이면 뒤의 것에 "~2"를 붙임 (살아 있는 항목이 원래 이름을 가짐) */
function uniqueNames(items: Item[], dir: string) {
  const used = new Set<string>();
  const next = new Map<string, number>();
  // 살아 있는 것, 지워진 것, 이름만 남은 것의 순서로
  const order = (it: Item) =>
    it.elsewhere === 'place' && !it.torn ? 2 : it.deleted ? 1 : 0;
  for (const turn of [0, 1, 2])
    for (const it of items) {
      if (order(it) !== turn) continue;
      const { name } = it;
      if (used.has(name)) {
        const dot = name.lastIndexOf('.');
        const [base, ext] =
          dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name, ''];
        let n = next.get(name) ?? 2;
        while (used.has(it.name)) it.name = `${base}~${n++}${ext}`;
        next.set(name, n);
        it.path = childPath(dir, it.name);
      }
      used.add(it.name);
    }
}

export class Volume {
  readonly info: VolumeAnswer;
  readonly ntfs: boolean;
  readonly fat: boolean;
  /** 유닉스 계열 (ext, HFS+, APFS, UFS, CD) */
  readonly unix: boolean;
  /** 파일의 빈 구간을 적지 않고 건너뛰는 파일시스템 */
  private readonly holes: boolean;
  private listings = new Map<string, Listing>();
  /** 같은 자리를 쓴 지워진 파일들 (FAT은 번호, 나머지는 속성까지), 처음 필요할 때 */
  private shared?: Set<string> | null;
  /** 살아 있는 파일의 이름들: 상위 폴더 → [이름, 번호, 순번, 폴더인지] (망가진 폴더가 있을 때만) */
  private names?: LiveNames;
  /** 고아 파일을 찾다가 실패함: 엔진은 두 번째부터 찾은 데까지를 다 찾은 것처럼 줌 */
  private halted = false;
  /** 폴더를 읽는 것과 상관없는 일로 늘어난 손상 표시 */
  private aside = 0;

  constructor(
    readonly engine: Engine,
    readonly image: number,
    readonly start: number,
    private kept: Kept = { items: [], doubts: new Map() },
    /** 엔진에서 이 볼륨을 가리키는 값 (APFS는 한 자리에 볼륨이 여럿) */
    readonly handle = start,
    /** 암호화되지 않은 자리가 섞인 BitLocker 볼륨 */
    private mixed = false
  ) {
    this.info = engine.call('volume', image, handle);
    this.ntfs = this.info.fs === 'ntfs';
    this.fat = /^(fat|exfat)/.test(this.info.fs);
    this.unix = !this.ntfs && !this.fat;
    this.holes = /^(ext\d|ufs)/.test(this.info.fs);
  }

  forget(dir?: string) {
    if (dir === undefined) this.listings.clear();
    else this.listings.delete(dir);
  }

  /** 이 경로로 가는 데 필요한 폴더만 남김 (이미지 전체를 훑을 때 목록이 모두 쌓이지 않게) */
  keepOnly(path: string) {
    for (const dir of this.listings.keys())
      if (dir !== '/' && !path.startsWith(`${dir}/`)) this.listings.delete(dir);
  }

  /** 볼륨 이름표 */
  label(): string {
    try {
      if (this.ntfs) {
        // $Volume의 이름 속성
        const buffer = new Uint8Array(256);
        const got = this.engine.fill(
          'read',
          [this.image, this.handle, 3, 0x60, 0],
          0,
          buffer
        );
        for (let id = 1; got < 0 && id < 8; id++) {
          const n = this.engine.fill(
            'read',
            [this.image, this.handle, 3, 0x60, id],
            0,
            buffer
          );
          if (n >= 0)
            return new TextDecoder('utf-16le').decode(buffer.subarray(0, n));
        }
        return new TextDecoder('utf-16le').decode(
          buffer.subarray(0, Math.max(got, 0))
        );
      }
      if (this.unix) return this.unixLabel();
      const label = this.dir(this.info.root).entries.find((e) =>
        e.name.endsWith(LABEL)
      );
      return label?.name.slice(0, -LABEL.length).trim() ?? '';
    } catch (error) {
      if (error instanceof EngineError) return '';
      throw error;
    }
  }

  /** 볼륨 머리에 적힌 이름 (HFS+는 엔진이 주지 않음, APFS는 컨테이너가 앎) */
  private unixLabel(): string {
    const { fs } = this.info;
    const [at, length] = fs.startsWith('ext')
      ? [1024 + 120, 16]
      : fs === 'iso9660'
        ? [32768 + 40, 32]
        : fs === 'ufs2'
          ? [65536 + 680, 32]
          : [0, 0];
    const b = new Uint8Array(length);
    if (this.info.framed) return '';
    const n = this.engine.fill('raw', [this.image], this.info.base + at, b);
    return new TextDecoder()
      .decode(b.subarray(0, Math.max(n, 0)))
      .split('\0')[0]
      .trim();
  }

  private dir(inode: number) {
    return this.engine.call<{ entries: NameAnswer[]; partial: boolean }>(
      'dir',
      this.image,
      this.handle,
      inode
    );
  }

  /** 지금까지 손상되거나 이미지 밖인 곳을 읽은 횟수 (폴더를 읽는 데서만) */
  private marks = () => this.engine.number('marks', this.image) - this.aside;

  /** 폴더를 읽는 것과 상관없는 일: 거기서 만난 손상으로 폴더가 일부만 읽혔다고 하지 않게 */
  private apart<T>(work: () => T): T {
    const before = this.engine.number('marks', this.image);
    try {
      return work();
    } finally {
      this.aside += this.engine.number('marks', this.image) - before;
    }
  }

  list(path: string): Listing {
    const known = this.listings.get(path);
    if (known) return known;
    if (path !== '/') this.find(path); // 상위 폴더의 손상을 이 폴더의 것으로 보지 않게 먼저
    const before = this.marks();
    const listing = this.read(path);
    if (this.marks() !== before) listing.partial = true;
    this.listings.set(path, listing);
    return listing;
  }

  private read(path: string): Listing {
    if (path === '/') {
      const { entries, partial } = this.folder(this.info.root);
      const items = this.items(entries, path, this.info.root, false);
      if (this.kept.items.length) items.push(this.orphans(this.kept.items));
      return { items, partial };
    }
    const folder = this.find(path);
    if (!folder.dir) throw new EngineError('not a folder');
    if (folder.inside) return { items: folder.inside, partial: false };
    const { entries, partial } = this.folder(folder.inode);
    return {
      items: this.items(entries, path, folder.inode, !!folder.deleted),
      partial,
    };
  }

  /**
   * 폴더의 이름들
   * NTFS에서 폴더의 색인이 망가졌으면 파일마다 적힌 상위 폴더로 채움 (그래도 다 알 수는 없으므로 일부만 읽은 것으로)
   */
  private folder(inode: number): {
    entries: NameAnswer[];
    partial: boolean;
  } {
    if (!this.ntfs) return this.dir(inode);
    const before = this.marks();
    let entries: NameAnswer[] = [];
    let partial = false;
    let broken: EngineError | undefined;
    try {
      ({ entries, partial } = this.dir(inode));
    } catch (error) {
      if (!(error instanceof EngineError)) throw error;
      broken = error;
      if (inode === this.info.root && !this.halted) {
        this.halted = true;
        return this.folder(inode);
      }
    }
    if (inode === this.info.root) partial ||= this.halted;
    if (!broken && !partial && this.marks() === before)
      return { entries, partial };
    const seen = new Set(entries.map((n) => `${n.addr}|${n.name}`));
    let found = 0;
    let names: LiveNames | undefined;
    try {
      names = this.liveNames();
    } catch (error) {
      // $MFT도 끝까지 읽지 못함: 읽은 것만
      if (!(error instanceof EngineError)) throw error;
    }
    for (const [name, addr, seq, isDir] of names?.get(inode) ?? []) {
      if (seen.has(`${addr}|${name}`)) continue;
      found++;
      entries.push({
        name,
        addr,
        seq,
        type: isDir ? NAME.dir : 5,
        flags: 1,
        meta: this.engine.call('meta', this.image, this.handle, addr),
      });
    }
    if (broken && !found) throw broken;
    return { entries, partial: true };
  }

  private liveNames() {
    if (this.names) return this.names;
    const names: LiveNames = new Map();
    this.metas(true, ({ addr, meta }) => {
      for (const [parent, space, name] of meta?.links ?? []) {
        if (space === 2 || name === '.') continue;
        const list = names.get(parent) ?? [];
        list.push([name, addr, meta!.seq, meta!.type === META.dir]);
        names.set(parent, list);
      }
    });
    return (this.names = names);
  }

  /** 모든 메타데이터를 나눠서 봄 (한 번에 받으면 큰 볼륨에서 메모리를 많이 씀) */
  private metas(live: boolean, visit: (n: NameAnswer) => void) {
    const STEP = 20_000;
    this.apart(() => {
      for (let from = this.info.first; from <= this.info.last; from += STEP) {
        const to = Math.min(from + STEP - 1, this.info.last);
        const { entries } = this.engine.call<{ entries: NameAnswer[] }>(
          'metas',
          this.image,
          this.handle,
          from,
          to,
          +live
        );
        entries.forEach(visit);
      }
    });
  }

  /** 경로의 항목 (정확히 같은 이름을 먼저, 없으면 대소문자 무시) */
  find(path: string): Item {
    const cut = path.lastIndexOf('/');
    const { items } = this.list(path.slice(0, cut) || '/');
    const lower = path.toLowerCase();
    const item =
      items.find((it) => it.path === path) ??
      items.find((it) => it.path.toLowerCase() === lower);
    if (!item) throw new EngineError('no such file or folder');
    return item;
  }

  /** 엔진의 이름들을 화면의 항목으로 (inDeleted: 지워진 폴더 안의 것은 모두 지워진 것) */
  items(
    names: NameAnswer[],
    dir: string,
    parent: number,
    inDeleted: boolean
  ): Item[] {
    const out: Item[] = [];
    // (섹터에 머리가 붙은 CD는 엔진이 첫 기록만 읽으므로 나뉜 그대로)
    if (this.info.fs === 'iso9660' && !this.info.framed)
      names = joined(names, this.info.block);
    for (const n of names) {
      // 자기와 상위 폴더 (파일에 붙인 이름이면 숨긴 것이므로 보임)
      if (
        (n.name === '.' || n.name === '..') &&
        ((n.type || NAME.dir) === NAME.dir || n.meta?.type === META.dir)
      )
        continue;
      let name = n.name;
      if (this.fat) {
        // FAT의 관리 영역을 파일처럼 보여 주는 것은 뺌, 이름표는 내용이 있을 때만 (숨긴 파일)
        if (n.type === NAME.virtual || n.type === NAME.virtualDir) continue;
        if (name.endsWith(LABEL)) {
          if (!n.meta?.size) continue;
          name = shortName(name.slice(0, -LABEL.length));
        }
        // 할당 비트맵과 대문자 표
        if (this.info.fs === 'exfat' && !n.meta?.zones) continue;
      }
      out.push(...this.entries(n, name, dir, parent, inDeleted));
    }
    out.forEach((it) => this.applyDoubt(it));
    if (this.fat) this.markShared(out);
    uniqueNames(out, dir);
    return out;
  }

  /** 폴더의 순번이 낡았어도, 그 번호의 살아 있는 파일에 이 폴더와 이름이 적혀 있으면 그 파일 */
  private metaOf(n: NameAnswer, parent: number, inDeleted: boolean) {
    const { meta } = n;
    const virtual = n.type === NAME.virtual || n.type === NAME.virtualDir;
    if (!this.ntfs || virtual || n.flags & NAME.unallocated || inDeleted)
      return meta;
    if (meta && sameRecord(n, meta, inDeleted)) return meta;
    try {
      const now: MetaAnswer = this.engine.call(
        'meta',
        this.image,
        this.handle,
        n.addr
      );
      const same =
        now.flags & META.allocated &&
        now.links?.some((l) => l[0] === parent && l[2] === n.name);
      if (same) n.seq = now.seq;
      return same ? now : meta;
    } catch (error) {
      if (!(error instanceof EngineError)) throw error;
      return meta;
    }
  }

  private entries(
    n: NameAnswer,
    name: string,
    dir: string,
    parent: number,
    inDeleted: boolean
  ): Item[] {
    const meta = this.metaOf(n, parent, inDeleted);
    const virtual = n.type === NAME.virtualDir || n.type === NAME.virtual;
    // CD는 지울 수 없음: 엔진은 다른 목록(Joliet 등)에만 있는 것을 지워졌다고 함
    const deleted =
      !virtual &&
      this.info.fs !== 'iso9660' &&
      (inDeleted ||
        !!(n.flags & NAME.unallocated) ||
        (!!meta && !(meta.flags & META.allocated)));
    const isDir = meta
      ? meta.type === META.dir || meta.type === META.virtualDir
      : n.type === NAME.dir;
    const it: Item = {
      name,
      path: childPath(dir, name),
      dir: isDir,
      size: 0,
      inode: n.addr,
    };
    if (deleted) it.deleted = true;
    // 0번은 $MFT 자신: 지워진 이름에 적혀 있으면 번호를 잃은 것
    if (!this.fat && !virtual && (n.addr || !deleted)) it.id = String(n.addr);
    // 이름만 남고 그 번호는 지금 다른 파일이 씀: 그 파일의 크기나 내용을 이 이름의 것처럼 보이지 않게
    const other =
      !!meta &&
      !virtual &&
      (this.ntfs
        ? !sameRecord(n, meta, inDeleted)
        : this.unix &&
          deleted &&
          (!!(meta.flags & META.allocated) ||
            (n.type !== 0 && (n.type === NAME.dir) !== isDir)));
    if (!meta || other) {
      if (!virtual) it.elsewhere = 'place';
      return [it];
    }
    this.times(it, meta, name, parent);
    const data = meta.attrs.filter((a) => a[1] !== NTFS_REPARSE);
    const main = this.ntfs
      ? data.find((a) => a[0] === '')
      : this.unix
        ? data.find((a) => a[1] !== RESOURCE && a[1] !== EXTENDED)
        : this.exact(data[0], meta, deleted);
    // 내용이 적힌 곳을 잃은 파일: 빈 파일로 보이지 않게 (관리용 파일은 원래 없는 것이 있음)
    if (this.ntfs && !isDir && !virtual && !main && !meta.index)
      if (meta.broken || (n.addr >= 24 && parent !== EXTEND))
        it.elsewhere = 'place';
    if (!isDir && !validSize(main ? main[3] : meta.size))
      it.elsewhere = 'place';
    else if (!isDir && main) {
      // 맥의 압축 파일: 속성에는 압축된 크기가 적힘
      it.size = (this.unix && main[5] & ATTR.packed && meta.size) || main[3];
      it.attr = main;
    } else if (!isDir && !this.ntfs) it.size = meta.size;
    // 내용의 자리를 적은 블록을 읽지 못함: 빈 구간으로 보여 0을 내용인 것처럼 주게 됨
    // (자리를 따로 둔 블록에 적는 ext와 UFS만: HFS+는 확장 속성만 손상돼도 torn이라 멀쩡한 내용까지 막음)
    // 맥의 압축 파일이 0바이트로 나오면 압축한 내용이 든 속성을 읽지 못한 것 (빈 파일은 압축하지 않음)
    if (this.unix && !isDir && meta.flags & META.packed && !it.size)
      it.elsewhere = 'place';
    if (!isDir && meta.torn && /^(ext|ufs)/.test(this.info.fs)) {
      it.elsewhere = 'place';
      it.torn = true;
    }
    // 지우면 내용의 자리와 크기까지 지우는 파일시스템(ext3·4 등): 원래 빈 파일이었는지 알 수 없음
    if (this.unix && deleted && !virtual && !(isDir ? meta.size : it.size))
      it.elsewhere ??= 'place';
    if (this.unix && !virtual) {
      if (meta.type === META.link) {
        it.link = meta.link ?? this.linkOf(it);
        // 내용은 가리키는 경로뿐: 파일의 내용처럼 읽으면 0이 나오기도 함
        if (it.link !== undefined) {
          it.size = 0;
          it.attr = undefined;
        }
      }
      if (meta.mode !== undefined)
        it.owner = `${modeText(meta.type, meta.mode)} ${meta.uid}:${meta.gid}`;
      if (meta.removed) it.removed = meta.removed;
    }
    if (main && main[5] & ATTR.encrypted) it.encrypted = true;
    this.reparse(it, meta);
    this.judge(it, meta);
    // 폴더의 자리를 지금 다른 파일이 씀
    if (isDir && this.fat && deleted && main) {
      const [run] = main[8];
      if (run && this.used(run[0], 1) > 0) it.overwritten = true;
    }
    const out = [it];
    // 파일에 딸린 ADS, 맥의 리소스 포크와 확장 속성
    if (!this.fat)
      for (const attr of data) {
        if (attr === main || (this.ntfs && attr[0] === '')) continue;
        const title = attr[1] === RESOURCE ? 'rsrc' : attr[0];
        const known = validSize(attr[3]);
        const stream: Item = {
          ...it,
          name: `${name}:${title}`,
          path: childPath(dir, `${name}:${title}`),
          dir: false,
          size: known ? attr[3] : 0,
          ads: true,
          attr: known ? attr : undefined,
          wof: undefined,
          link: undefined,
          elsewhere: known ? undefined : 'place',
          overwritten: undefined,
          doubt: undefined,
          assumed: undefined,
          encrypted: attr[5] & ATTR.encrypted ? true : undefined,
        };
        // $BadClus:$Bad는 볼륨만 한 빈 구간: 저장된 것이 있으면 숨긴 자료일 수 있어 알림
        if (
          n.addr === 8 &&
          attr[0] === '$Bad' &&
          attr[8].every((run) => run[2] & (RUN.sparse | RUN.filler))
        )
          stream.hole = true;
        this.judge(stream, meta);
        out.push(stream);
      }
    return out;
  }

  /** exFAT의 항목에 적힌 대로: 엔진은 실제로 쓴 크기와, 지워진 파일이 이어져 있었다는 표시를 보지 않음 */
  private exact(
    attr: AttrAnswer | undefined,
    { whole, first, valid, size }: MetaAnswer,
    deleted: boolean
  ): AttrAnswer | undefined {
    if (valid === undefined || !size) return attr;
    const out: AttrAnswer = attr
      ? [...attr]
      : ['', 1, 0, size, size, ATTR.nonresident, 0, 0, []];
    out[4] = Math.min(valid, size);
    if (whole && deleted && first! >= 2) {
      const { start, cluster, block } = this.info;
      const at = (start + (first! - 2) * cluster) / block;
      const count = (Math.ceil(size / cluster) * cluster) / block;
      out[8] = [[at, count, 0]];
    }
    return out[8].length ? out : attr;
  }

  private times(it: Item, meta: MetaAnswer, name: string, parent: number) {
    const [created, modified, changed, accessed] = meta.written ?? meta.times;
    const put = (
      key: 'created' | 'modified' | 'changed' | 'accessed',
      ms: number
    ) => {
      if (ms) it[key] = ms;
    };
    if (this.info.fs === 'exfat') {
      // 시각마다 UTC와의 차이가 따로 있음: 모두 적혀 있을 때만 UTC로, 아니면 적힌 그대로의 벽시계 시각
      const zones = meta.zones ?? [0, 0, 0];
      it.local = zones.some((z) => !(z & 0x80)) || undefined;
      const utc = (ms: number, zone: number) =>
        !ms || it.local ? ms : ms - (((zone & 0x7f) << 25) >> 25) * 900_000;
      put('created', utc(created, zones[0]));
      put('modified', utc(modified, zones[1]));
      put('accessed', utc(accessed, zones[2]));
      return;
    }
    put('created', created);
    put('modified', modified);
    put('accessed', accessed);
    if (this.fat) {
      it.local = true;
      return;
    }
    put('changed', changed);
    if (this.unix) return;
    // 하드 링크는 이름마다 시각이 따로 있음
    const link =
      meta.links?.find((l) => l[0] === parent && l[2] === name) ??
      meta.links?.find((l) => l[2] === name) ??
      meta.links?.find((l) => l[1] !== 2);
    if (link) it.nameTimes = link.slice(3) as number[];
  }

  /** 엔진이 주지 않는 긴 링크: 내용이 곧 경로 */
  private linkOf(it: Item): string | undefined {
    if (!it.attr || !it.size || it.size > 4096) return undefined;
    const b = new Uint8Array(it.size);
    const n = this.engine.fill('read', this.place(it, it.attr), 0, b);
    return n === b.length ? new TextDecoder().decode(b) : undefined;
  }

  /** 자리만 남기고 내용을 다른 곳에 두었거나 따로 압축한 파일 */
  private reparse(it: Item, meta: MetaAnswer) {
    const attr = meta.attrs.find((a) => a[1] === NTFS_REPARSE);
    if (!attr || it.dir) return;
    const b = new Uint8Array(24);
    if (this.engine.fill('read', this.place(it, attr), 0, b) < 16) return;
    const view = new DataView(b.buffer);
    const tag = view.getUint32(0, true);
    if (tag === 0x80000017) {
      // WOF: 제공자 1은 WIM 파일 안, 2는 파일 단위 압축
      const packed = meta.attrs.find((a) => a[0] === 'WofCompressedData');
      if (view.getUint32(12, true) === 2 && packed)
        it.wof = { algorithm: view.getUint32(20, true), attr: packed };
      else it.elsewhere = 'wim';
    } else if (tag === 0x80000013) it.elsewhere = 'dedup';
    else if (tag === 0x80000008) it.elsewhere = 'wim';
    else if ((tag & 0xffff0fff) >>> 0 === 0x9000001a) {
      if (this.empty(it)) it.elsewhere = 'cloud';
      // 일부만 내려받음: 나머지는 0으로 읽힘
      // (NTFS 압축은 원래 빈 조각이 있음)
      else if (
        !(it.attr && it.attr[5] & ATTR.packed) &&
        it.attr?.[8].some((run) => run[2] & RUN.sparse)
      )
        it.doubt = 'cloud';
    }
  }

  /** 크기는 있지만 저장된 것이 없는지 */
  private empty({ attr }: Item) {
    return (
      !!attr &&
      !!(attr[5] & ATTR.nonresident) &&
      attr[3] > 0 &&
      attr[8].every((run) => run[2] & RUN.sparse)
    );
  }

  /** 지워진 항목의 내용을 얼마나 믿을 수 있는지 */
  private judge(it: Item, meta: MetaAnswer) {
    const attr = it.wof?.attr ?? it.attr;
    if (!it.deleted || !attr || !(attr[5] & ATTR.nonresident)) return;
    if (this.fat && !meta.whole) {
      const { fs, cluster, start, lastBlock } = this.info;
      // 지우면 FAT의 사슬이 사라짐: 한 클러스터를 넘으면 조각난 자리를 알 수 없음
      if (it.size > cluster) it.assumed = true;
      // 큰 FAT32에서는 지울 때 첫 클러스터의 위 16비트가 사라지기도 함
      else if (fs === 'fat32' && attr[8].length) {
        const clusters = ((lastBlock + 1) * this.info.block) / cluster;
        const first = (attr[8][0][0] * this.info.block - start) / cluster + 2;
        if (clusters > 0xffff && first <= 0xffff) it.assumed = true;
      }
    }
    let stored = 0;
    let covered = 0;
    for (const [block, count, flags] of attr[8]) {
      covered += count;
      if (flags & (RUN.sparse | RUN.filler)) continue;
      stored += count;
      const used = this.used(block, count);
      if (used > 0) it.overwritten = true;
      else if (used < 0 && !it.doubt) it.doubt = 'unknown';
    }
    // 적힌 크기만큼의 자리가 남아 있지 않음
    if (!this.ntfs && stored * this.info.block < it.size) it.overwritten = true;
    if (this.ntfs && covered * this.info.block < Math.min(attr[3], attr[4]))
      it.overwritten = true;
    if (!this.fat && !it.overwritten) {
      const shared = this.sharing();
      if (!shared) it.doubt ??= 'unknown';
      else if (shared.has(this.key(it, attr))) it.doubt = 'shared';
    }
    // 평문으로 남은 자리에 있던 것이면 복호화해 엉뚱한 값이 됨
    if (this.mixed && !it.overwritten) it.doubt ??= 'mixed';
  }

  /**
   * FAT: 지워진 다른 파일과 자리가 겹치는 것 (어느 폴더에 있든)
   * 지워진 것의 기록이 한곳에 모여 있지 않아, 처음 필요할 때 모든 폴더를 한 번 읽음
   */
  private markShared(items: Item[]) {
    const gone = items.filter((it) => it.deleted && !it.dir && it.attr);
    if (!gone.length) return;
    this.shared ??= this.sharedInFat();
    for (const it of gone)
      if (!it.overwritten && this.shared.has(String(it.inode)))
        it.doubt = 'shared';
  }

  private sharedInFat(): Set<string> {
    const spans: Parameters<typeof overlapping>[0] = [];
    // 시작과 크기가 같으면 이름만 바꾸거나 옮긴 같은 파일
    const files = new Map<string, number>();
    const folders = [{ inode: this.info.root, gone: false }];
    const seen = new Set(folders.map((f) => f.inode));
    this.apart(() => {
      for (const { inode, gone } of folders) {
        let names: NameAnswer[];
        try {
          names = this.dir(inode).entries;
        } catch (error) {
          // 읽지 못한 폴더는 볼 때 알림
          if (!(error instanceof EngineError)) throw error;
          continue;
        }
        for (const { name, addr, flags, meta } of names) {
          if (!meta || name === '.' || name === '..') continue;
          const deleted = gone || !!(flags & NAME.unallocated);
          if (meta.type === META.dir) {
            if (!seen.has(addr)) folders.push({ inode: addr, gone: deleted });
            seen.add(addr);
            continue;
          }
          const runs = this.exact(meta.attrs[0], meta, deleted)?.[8];
          if (!deleted || !runs?.length) continue;
          const same = `${runs[0][0]}|${meta.size}`;
          const file = files.get(same) ?? addr;
          files.set(same, file);
          for (const [block, count] of runs)
            spans.push([block, block + count, String(addr), file]);
        }
      }
    });
    return overlapping(spans);
  }

  private key = (it: Item, attr: AttrAnswer) =>
    `${it.inode}|${attr[1]}|${attr[2]}`;

  /** 지워진 다른 파일과 자리가 겹치는 속성들 (어느 쪽의 내용인지 알 수 없음), 다 볼 수 없으면 null */
  private sharing(): Set<string> | null {
    if (this.shared !== undefined) return this.shared;
    const spans: [from: number, to: number, key: string, inode: number][] = [];
    try {
      this.metas(false, ({ addr, meta }) => {
        for (const attr of meta?.attrs ?? [])
          if (this.unix || attr[1] === NTFS_DATA)
            for (const [block, count, flags] of attr[8])
              if (!(flags & (RUN.sparse | RUN.filler)))
                spans.push([
                  block,
                  block + count,
                  `${addr}|${attr[1]}|${attr[2]}`,
                  addr,
                ]);
      });
      this.shared = overlapping(spans);
    } catch (error) {
      if (!(error instanceof EngineError)) throw error;
      this.shared = null;
    }
    return this.shared;
  }

  /** 엔진에서 속성 하나를 가리키는 값들 */
  place(it: Item, attr: AttrAnswer): number[] {
    return [this.image, this.handle, it.inode, attr[1], attr[2]];
  }

  /**
   * 파일 내용이 이미지 안 어디에 있는지
   * null이면 위치로 나타낼 수 없음 (압축, MFT 안의 작은 파일): 엔진으로 읽어야 함
   */
  extents(it: Item): DiskExtent[] | null {
    if (it.elsewhere) throw new EngineError('content is not in this volume');
    const { attr } = it;
    if (!it.size) return [];
    if (!attr) throw new EngineError('file run list is incomplete');
    if (
      it.wof ||
      this.info.framed ||
      attr[5] & ATTR.packed ||
      !(attr[5] & ATTR.nonresident)
    )
      return null;
    const [, , , size, written, , , skip, runs] = attr;
    const out: DiskExtent[] = [];
    let at = -skip;
    for (const [block, count, flags] of runs) {
      if (at >= size) break;
      if (flags & RUN.filler && !this.holes)
        throw new EngineError('file run list is incomplete');
      const length = count * this.info.block;
      const from = Math.max(at, 0);
      const to = Math.min(at + length, size);
      const zero = !!(flags & (RUN.sparse | RUN.filler));
      // 기록된 크기 뒤는 아직 쓰지 않은 자리: 디스크에 남은 다른 내용이 섞이지 않게 0으로
      const real = zero ? from : Math.max(from, Math.min(to, written));
      if (real > from)
        out.push({
          offset: this.info.base + block * this.info.block + (from - at),
          length: real - from,
        });
      if (to > real) out.push({ offset: 0, length: to - real, zero: true });
      at += length;
    }
    if (at < size) {
      // 살아 있는 파일의 자리가 모자라면 0을 내용인 것처럼 보여 주지 않음
      // (기록된 크기까지는 있으면 나머지는 원래 저장하지 않은 자리)
      // (ext와 UFS는 끝의 빈 구간을 적지 않음)
      if (at < written && !this.holes && (!it.deleted || at <= 0))
        throw new EngineError('file run list is incomplete');
      out.push({ offset: 0, length: size - Math.max(at, 0), zero: true });
    }
    return out;
  }

  /** 이 파일이 가진 자리 전체 (파일 끝 뒤의 남는 곳, 압축된 바이트까지) */
  owned(it: Item): DiskExtent[] {
    const attr = it.wof?.attr ?? it.attr;
    if (!attr || this.info.framed) return [];
    const { base, block, cluster, start } = this.info;
    const out = attr[8]
      .filter((run) => !(run[2] & (RUN.sparse | RUN.filler)))
      .map(([at, count]) => ({
        offset: base + at * block,
        length: count * block,
      }));
    const last = out[out.length - 1];
    if (last && cluster > block) {
      const end = last.offset + last.length - base - start;
      last.length += Math.ceil(end / cluster) * cluster - end;
    }
    return out;
  }

  /** 압축된 파일에서 저장된 내용이 끝나는 파일 안 위치 (그 뒤는 모두 0) */
  storedSize({ size, attr, wof }: Item): number {
    // 맥의 압축은 속성에 적힌 크기가 압축한 크기라, 푼 크기까지
    if (wof || !attr || this.unix) return size;
    let at = 0;
    let end = 0;
    for (const [, count, flags] of attr[8]) {
      at += count;
      if (!(flags & (RUN.sparse | RUN.filler))) end = at;
    }
    const unit = Math.max(attr[6], 1);
    return Math.min(
      size,
      attr[4],
      Math.ceil(end / unit) * unit * this.info.block
    );
  }

  /** 클러스터의 첫 폴더 항목의 번호 (FAT) */
  firstEntry(at: number): number {
    const { entries, start, cluster } = this.info;
    return (start + (at - 2) * cluster - entries) / 32 + 3;
  }

  /** 쓰는 블록이 있으면 1, 모두 비었으면 0, 알 수 없으면 -1 */
  private used(block: number, count: number) {
    return this.engine.number('used', this.image, this.handle, block, count);
  }

  /** 폴더 항목이 놓인 클러스터 (FAT) */
  clusterOf(inode: number): number {
    const { entries, start, cluster } = this.info;
    return Math.floor((entries + (inode - 3) * 32 - start) / cluster) + 2;
  }

  /** 이 자리를 쓰는지 */
  usage(offset: number): 'free' | 'used' | 'unknown' {
    if (this.info.framed) return 'unknown';
    const block = Math.floor((offset - this.info.base) / this.info.block);
    const used = this.used(block, 1);
    return used < 0 ? 'unknown' : used ? 'used' : 'free';
  }

  /** 빈 자리에서 찾은 것들을 맨 위 폴더의 $OrphanFiles로 (바꾸기 전의 것을 돌려줌) */
  adopt({ items, doubts }: Kept): Kept {
    const before = { ...this.kept };
    this.kept.items = items;
    this.kept.doubts = doubts;
    for (const folder of items)
      folder.inside?.forEach((it) => this.applyDoubt(it));
    this.forget();
    return before;
  }

  private applyDoubt(it: Item) {
    const doubt = this.kept.doubts.get(it.inode);
    if (doubt && it.deleted) it.doubt ??= doubt;
  }

  private orphans(inside: Item[]): Item {
    return {
      name: ORPHANS,
      path: `/${ORPHANS}`,
      dir: true,
      size: 0,
      inode: 0,
      inside,
    };
  }
}

/** CD: 4GB가 넘는 파일은 같은 이름의 기록 여럿에 나눠 적힘 → 하나로 */
function joined(names: NameAnswer[], block: number): NameAnswer[] {
  const out: NameAnswer[] = [];
  for (const n of names) {
    const last = out.at(-1);
    const [a] = last?.meta?.attrs ?? [];
    const [b] = n.meta?.attrs ?? [];
    if (
      !last?.meta?.more ||
      last.name !== n.name ||
      !a ||
      !b ||
      !n.meta ||
      a[3] % block // 규격과 달리 블록을 채우지 않은 조각은 이어 붙이면 어긋남
    ) {
      out.push(n);
      continue;
    }
    const attr: AttrAnswer = [...a];
    attr[3] += b[3];
    attr[4] += b[4];
    attr[8] = [...a[8], ...b[8]];
    out[out.length - 1] = {
      ...last,
      meta: {
        ...last.meta,
        size: attr[3],
        attrs: [attr],
        more: n.meta.more,
      },
    };
  }
  return out;
}

/** "drwxr-xr-x" (엔진의 종류와 권한 비트) */
function modeText(type: number, mode: number): string {
  // 엔진의 번호: 파일, 폴더, FIFO, 문자 장치, 블록 장치, 링크, 그림자, 소켓
  const kind = '?-dpcbl?s'[type] ?? '?';
  const bits = [...'rwxrwxrwx'].map((c, i) => (mode & (0o400 >> i) ? c : '-'));
  for (const [bit, at, c] of [
    [0o4000, 2, 's'],
    [0o2000, 5, 's'],
    [0o1000, 8, 't'],
  ] as const)
    if (mode & bit) bits[at] = bits[at] === '-' ? c.toUpperCase() : c;
  return kind + bits.join('');
}

/** 손상된 기록에는 음수나 말이 안 되는 크기가 적혀 있을 수 있음 */
const validSize = (n: number) => n >= 0 && n <= Number.MAX_SAFE_INTEGER;

/** FAT의 8.3 이름 ("FILE2   DLL" → "FILE2.DLL") */
function shortName(name: string): string {
  const ext = name.slice(8, 11).trim();
  return name.slice(0, 8).trim() + (ext && `.${ext}`);
}

/** 이름이 가리키던 그 파일의 레코드인지 (지우면 순번이 하나 늘어남) */
function sameRecord(n: NameAnswer, meta: MetaAnswer, inDeleted: boolean) {
  if (!n.seq) return true; // 순번을 적지 않은 이름 (고아)
  if (!(n.flags & NAME.unallocated)) return n.seq === meta.seq;
  const live = !!(meta.flags & META.allocated);
  // 살아 있는 레코드면 그 파일의 옛 이름: 지워진 폴더 안에서만 그 파일로 봄
  if (live) return inDeleted && n.seq === meta.seq;
  return n.seq === meta.seq || (n.seq % 0xffff) + 1 === meta.seq;
}

/** 다른 파일의 것과 겹치는 것들의 key */
export function overlapping(
  spans: [from: number, to: number, key: string, owner: number][]
): Set<string> {
  const out = new Set<string>();
  spans.sort((a, b) => a[0] - b[0]);
  // 앞의 것들 가운데 가장 뒤까지 간 것과, 주인이 다른 것 가운데 가장 뒤까지 간 것
  let [far, other] = [spans[0], undefined as (typeof spans)[0] | undefined];
  for (const span of spans.slice(1)) {
    const rival = span[3] === far[3] ? other : far;
    if (rival && span[0] < rival[1]) {
      out.add(span[2]);
      out.add(rival[2]);
    }
    if (span[1] > far[1]) {
      if (span[3] !== far[3]) other = far;
      far = span;
    } else if (span[3] !== far[3] && (!other || span[1] > other[1]))
      other = span;
  }
  return out;
}
