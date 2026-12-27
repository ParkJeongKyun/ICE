/** 이미지의 모든 폴더를 하나씩 읽음 (전체 찾기, 타임라인, 자리의 주인 찾기) */
import { EngineError } from './engine';
import type { DiskImage } from './image';
import { ORPHANS, type Item, type Volume } from './volume';

/** 이보다 긴 경로의 폴더는 들어가지 않음 (조작된 이미지에서 끝없이 길어지지 않게) */
const MAX_PATH = 4096;

export class Walker {
  /** 읽은 폴더 수, 읽지 못했거나 일부만 읽은 폴더 수 (빠진 파일이 있을 수 있음) */
  folders = 0;
  failed = 0;
  private stack: { partition: number; path: string }[];
  /** 이미 들어간 폴더 (망가진 볼륨에서 여러 항목이 같은 폴더를 가리켜 끝없이 되풀이되지 않게) */
  private seen = new Set<string>();

  /** only와 from을 주면 그 파티션의 그 폴더부터 */
  constructor(
    private image: DiskImage,
    only?: number,
    from = '/',
    /** 앞서 빈 자리에서 찾은 폴더에도 들어감 */
    private found = true
  ) {
    this.stack = image.layout.partitions
      .filter((p) => p.fs && (only === undefined || p.index === only))
      .map((p) => ({ partition: p.index, path: from }))
      .reverse();
  }

  /** 다음 폴더 (끝이면 undefined), 이미지를 읽지 못하면 ImageFault */
  next(): { partition: number; items: Item[] } | undefined {
    for (let at = this.stack.pop(); at; at = this.stack.pop()) {
      const { partition, path } = at;
      let volume: Volume;
      try {
        volume = this.image.volume(partition);
      } catch (error) {
        // 열리지 않는 볼륨 하나 때문에 나머지를 멈추지 않음 (읽지 못한 것으로 셈)
        if (!(error instanceof EngineError)) throw error;
        this.failed++;
        continue;
      }
      // 고아 폴더는 마지막에: 나머지 폴더에서 본 것을 엔진에 알려 주어 다시 훑지 않게
      if (path === `/${ORPHANS}` && !volume.fat)
        this.image.engine.number('walked', this.image.id, volume.handle);
      let items: Item[];
      try {
        const listing = this.image.list(partition, path);
        if (listing.partial) this.failed++;
        items = listing.items;
      } catch (error) {
        if (!(error instanceof EngineError)) throw error;
        this.failed++;
        continue;
      }
      this.folders++;
      if (path === '/') this.seen.add(`${partition}|root`);
      const inside: typeof this.stack = [];
      for (const it of items) {
        if (!it.dir || (it.inside && !this.found)) continue;
        // 이름만 남음: 번호는 다른 폴더의 것이므로 그 폴더에 들어간 것으로 적지 않음
        if (it.elsewhere) {
          if (!it.deleted) this.failed++;
          continue;
        }
        const root = it.inode === this.image.volume(partition).info.root;
        const key = `${partition}|${root ? 'root' : it.inode}|${!!it.deleted}`;
        if (it.inode && this.seen.has(key)) {
          // 살아 있는 폴더 둘이 한 자리를 가리킴: 이쪽 경로로는 안의 파일이 나오지 않음
          if (!it.deleted) this.failed++;
          continue;
        }
        this.seen.add(key);
        if (it.path.length > MAX_PATH) this.failed++;
        else inside.push({ partition, path: it.path });
      }
      const orphans = inside.findIndex((d) => d.path === `/${ORPHANS}`);
      if (orphans >= 0) this.stack.unshift(...inside.splice(orphans, 1));
      this.stack.push(...inside.reverse());
      // 하위 폴더를 찾을 때 상위 폴더의 목록이 필요하므로, 상위가 아닌 것만 버림
      this.image
        .volume(partition)
        .keepOnly(this.stack[this.stack.length - 1]?.path ?? '/');
      return { partition, items };
    }
    return undefined;
  }
}
