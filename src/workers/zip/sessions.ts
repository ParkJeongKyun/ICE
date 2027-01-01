/** 워커가 부르는 ZIP 함수들: 디스크 이미지와 같은 물음에 답함 (화면은 둘을 가리지 않음) */
import type {
  DiskEntry,
  DiskHardFile,
  DiskImageInfo,
} from '@/types/worker/analysis.worker.types';
import { NoSession, type ScanStep } from '../disk/sessions';
import { ZipArchive } from './archive';

interface Session {
  archive: ZipArchive;
  walk?: {
    entries: DiskEntry[][];
    at: number;
    from: number;
    unchecked: number;
  };
}

export class ZipSessions {
  private sessions = new Map<number, Session>();
  // 디스크 이미지의 번호(양수)와 겹치지 않게 음수로
  private nextId = -1 - Math.floor(Math.random() * 2 ** 30);

  constructor(private working?: () => void) {}

  static owns = (id?: number) => id !== undefined && id < 0;

  private of(id: number): Session {
    const session = this.sessions.get(id);
    if (!session) throw new NoSession();
    return session;
  }
  archive = (id: number) => this.of(id).archive;

  async open(file: File): Promise<DiskImageInfo> {
    const archive = await ZipArchive.open(file, this.working);
    const id = this.nextId--;
    this.sessions.set(id, { archive });
    return archive.info(id);
  }

  close(id: number) {
    this.sessions.delete(id);
  }

  /** 모든 항목을 한 토막씩 (check: 앞부분을 풀어 형식도 확인) */
  async scan(
    id: number,
    restart: boolean,
    count: number,
    millis: number,
    check: boolean
  ): Promise<ScanStep> {
    const session = this.of(id);
    if (restart)
      session.walk = {
        entries: session.archive.all(),
        at: 0,
        from: 0,
        unchecked: 0,
      };
    const { walk } = session;
    if (!walk) throw new Error('no scan to continue');
    const folders: ScanStep['folders'] = [];
    const until = performance.now() + millis;
    for (
      let n = 0;
      walk.at < walk.entries.length && n < count && performance.now() < until;
    ) {
      const folder = walk.entries[walk.at];
      const entries: DiskEntry[] = [];
      while (walk.from < folder.length && n < count) {
        const entry = ZipArchive.entryOf(folder[walk.from++]);
        n++;
        if (check) {
          if (!(await session.archive.check(entry))) walk.unchecked++;
          if (performance.now() >= until) n = count;
        }
        entries.push(entry);
      }
      if (entries.length) folders.push({ partition: 0, entries });
      if (walk.from < folder.length) break;
      walk.at++;
      walk.from = 0;
    }
    const done = walk.at >= walk.entries.length;
    // 그사이 새로 시작했으면 그것은 그대로
    if (done && session.walk === walk) session.walk = undefined;
    return {
      folders,
      read: walk.at,
      failed: 0,
      unchecked: walk.unchecked,
      done,
    };
  }

  /** 내용에서 찾을 파일들, 풀 수 없는 것의 수 */
  searchable(id: number): { files: DiskHardFile[]; unread: number } {
    const { archive } = this.of(id);
    const all = archive
      .all()
      .flat()
      .filter((e) => !e.dir && (e.size || archive.hides(e.path)));
    const files = all
      .filter((e) => e.size && !archive.problem(e.path))
      .map((e) => ({
        partition: 0,
        entry: ZipArchive.entryOf(e),
        size: e.size,
      }));
    return { files, unread: all.length - files.length };
  }
}
