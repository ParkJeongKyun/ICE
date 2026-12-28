/**
 * 워커가 부르는 디스크 함수들: 열린 이미지를 번호로 보관
 * 오래 걸리는 일(전체 훑기, 주인 찾기, 지워진 폴더 찾기)은 한 토막씩 하고 돌려줌
 */
import type {
  DiskEntry,
  DiskFileExtents,
  DiskHardFile,
  DiskImageInfo,
  DiskLostStep,
  DiskOwner,
  DiskSecret,
  DiskSpot,
  DiskUnlockResult,
} from '@/types/worker/analysis.worker.types';
import { CONTENT_HEAD, detectContent, mismatched } from './content';
import { EngineError, type DiskSource, type Engine } from './engine';
import { DiskImage } from './image';
import { Locator } from './locate';
import { LostScan } from './lost';
import { entryOf, type Item } from './volume';
import { Walker } from './walk';

/** 번호를 모름 (워커가 다시 시작됨): 화면이 이미지를 다시 엶 */
export class NoSession extends Error {}

interface Session {
  image: DiskImage;
  walk?: {
    walker: Walker;
    check: boolean;
    unchecked: number;
    rest: Item[];
    partition: number;
  };
  locator?: Locator;
  lost?: LostScan;
  /** 마지막으로 연 파일 (헥스 뷰어가 같은 파일을 조각씩 읽음) */
  file?: { partition: number; path: string; item: Item };
}

export interface ScanStep {
  folders: { partition: number; entries: DiskEntry[] }[];
  read: number;
  failed: number;
  unchecked: number;
  done: boolean;
}

/** 형식을 확인할 때 한 번에 보는 파일 수 */
const CHECK_CHUNK = 200;

export class DiskSessions {
  private sessions = new Map<number, Session>();
  // 워커가 다시 시작돼도 화면이 들고 있던 옛 번호와 겹치지 않게
  private nextId = 1 + Math.floor(Math.random() * 2 ** 30);

  constructor(private engine: Engine) {}

  private of(id: number): Session {
    const session = this.sessions.get(id);
    if (!session) throw new NoSession();
    return session;
  }

  /** secrets: 워커가 다시 시작돼 이미지를 다시 열 때, 앞서 잠금을 푼 볼륨도 함께 풂 */
  open(files: DiskSource[], secrets: DiskSecret[] = []): DiskImageInfo {
    const id = this.nextId++;
    const image = new DiskImage(this.engine, id, files);
    this.sessions.set(id, { image });
    for (const { partition, secret } of secrets)
      image.unlock(partition, secret);
    return this.info(id);
  }

  /** BitLocker 파티션의 잠금을 풂 (풀리면 파티션 정보가 달라지므로 함께 줌) */
  unlock(id: number, partition: number, secret: string): DiskUnlockResult {
    const session = this.of(id);
    const result = session.image.unlock(partition, secret);
    if (result.state !== 'open') return result;
    // 하던 훑기는 푼 볼륨을 모르므로 처음부터 다시
    session.walk = undefined;
    return { ...result, info: this.info(id) };
  }

  private info(id: number): DiskImageInfo {
    const { image } = this.of(id);
    const { table, partitions, notes } = image.layout;
    return {
      session: id,
      table,
      partitions,
      notes,
      format: image.ewf ? 'ewf' : 'raw',
      size: image.size,
      info: image.ewf ? image.info : null,
    };
  }

  close(id: number) {
    this.sessions.get(id)?.image.close();
    this.sessions.delete(id);
  }

  list(id: number, partition: number, path: string) {
    const { items, partial } = this.of(id).image.list(partition, path);
    return { entries: items.map(entryOf), partial };
  }

  scan(
    id: number,
    restart: boolean,
    count: number,
    millis: number,
    check: boolean
  ): ScanStep {
    const session = this.of(id);
    if (restart)
      session.walk = {
        walker: new Walker(session.image),
        check,
        unchecked: 0,
        rest: [],
        partition: 0,
      };
    const { walk } = session;
    if (!walk) throw new EngineError('no scan to continue');
    const folders: ScanStep['folders'] = [];
    const until = performance.now() + millis;
    let done = false;
    try {
      for (let n = 0; n < count && performance.now() < until; ) {
        if (!walk.rest.length) {
          const step = walk.walker.next();
          if (!step) {
            done = true;
            break;
          }
          walk.rest = step.items;
          walk.partition = step.partition;
        }
        const items = walk.check ? walk.rest.slice(0, CHECK_CHUNK) : walk.rest;
        walk.rest = walk.check ? walk.rest.slice(CHECK_CHUNK) : [];
        if (!items.length) continue;
        const entries = items.map((it) => {
          const entry = entryOf(it);
          if (
            walk.check &&
            !this.check(session.image, walk.partition, it, entry)
          )
            walk.unchecked++;
          return entry;
        });
        folders.push({ partition: walk.partition, entries });
        n += entries.length;
      }
    } catch (error) {
      session.walk = undefined;
      throw error;
    }
    if (done) session.walk = undefined;
    const { walker, unchecked } = walk;
    // 이미 기억해 둔 곳이 손상됐었음
    const failed = walker.failed || (done && session.image.corrupt ? 1 : 0);
    return { folders, read: walker.folders, failed, unchecked, done };
  }

  /** 파일의 형식과 확장자와 다른지를 채움, 확인할 수 없으면 거짓 */
  private check(
    image: DiskImage,
    partition: number,
    it: Item,
    entry: DiskEntry
  ): boolean {
    if (it.dir || it.ads || !it.size) return true;
    if (it.overwritten || it.encrypted || it.doubt || it.elsewhere)
      return false;
    const head = new Uint8Array(Math.min(it.size, CONTENT_HEAD));
    try {
      if (image.read(partition, it, 0, head) < head.length) return false;
    } catch (error) {
      if (!(error instanceof EngineError)) throw error;
      return false;
    }
    entry.content = detectContent(head);
    if (mismatched(it.name, entry.content)) entry.mismatch = true;
    return true;
  }

  extents(id: number, partition: number, path: string): DiskFileExtents {
    const { image } = this.of(id);
    return image.extents(partition, image.item(partition, path));
  }

  read(
    id: number,
    partition: number,
    path: string,
    offset: number,
    length: number
  ): Uint8Array<ArrayBuffer> {
    const session = this.of(id);
    let { file } = session;
    if (!file || file.partition !== partition || file.path !== path)
      file = session.file = {
        partition,
        path,
        item: session.image.item(partition, path),
      };
    const size = Math.max(0, Math.min(length, file.item.size - offset));
    const out = new Uint8Array(size);
    const n = session.image.read(partition, file.item, offset, out);
    return n < size ? out.slice(0, n) : out;
  }

  raw(id: number, offset: number, target: Uint8Array, stored = false) {
    return this.of(id).image.raw(offset, target, stored);
  }

  locate(
    id: number,
    offsets: number[] | null,
    hard: boolean,
    millis: number
  ): {
    spots: DiskSpot[] | null;
    owners: DiskOwner[];
    hard: DiskHardFile[];
    failed: number;
    unread: number;
    done: boolean;
  } {
    const session = this.of(id);
    if (offsets) session.locator = new Locator(session.image, offsets, hard);
    const { locator } = session;
    if (!locator) throw new EngineError('no search to continue');
    locator.owners = [];
    locator.hard = [];
    const until = performance.now() + millis;
    let more = true;
    try {
      while (more && performance.now() < until) more = locator.next();
    } catch (error) {
      session.locator = undefined;
      throw error;
    }
    if (!more) session.locator = undefined;
    return {
      spots: offsets && locator.spots,
      owners: locator.owners,
      hard: locator.hard,
      failed: locator.failed,
      unread: locator.unread,
      done: !more,
    };
  }

  lost(
    id: number,
    partition: number,
    restart: boolean,
    millis: number
  ): DiskLostStep {
    const session = this.of(id);
    if (restart) {
      session.lost = new LostScan(session.image, partition);
      session.file = undefined;
    }
    if (!session.lost) throw new EngineError('no search to continue');
    const step = session.lost.next(millis);
    if (step.done) session.lost = undefined;
    return step;
  }
}
