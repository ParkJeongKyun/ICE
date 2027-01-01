/**
 * FAT·exFAT의 빈 자리에 남은 옛 폴더와 파일 (빠른 포맷한 USB 등)
 * 엔진이 빈 자리에서 폴더 항목을 찾아 주면(The Sleuth Kit의 고아 파일 찾기와 같은 방식),
 * 이미 목록에 있는 것을 빼고, 서로 든 것은 원래 구조대로 보이게 함
 */
import type { DiskLostStep } from '@/types/worker/analysis.worker.types';
import { CONTENT_HEAD, detectContent, typesOf } from './content';
import { EngineError, type NameAnswer } from './engine';
import type { DiskImage } from './image';
import { childPath } from './paths';
import { overlapping, ORPHANS } from './volume';
import type { Item } from './volume';
import { Walker } from './walk';

/** 한 번에 훑는 항목 자리의 수 (32바이트씩: 16MB) */
const STEP = 1 << 19;
/** 조작된 이미지에서 끝없이 쌓이지 않게 */
const MAX_FOUND = 500_000;
/** 파일 하나가 쓰는 항목의 최대 수 (긴 이름) */
const MAX_SET = 21;

export class LostScan {
  private walk?: Walker;
  private known = new Set<number>();
  private spans: [number, number, string, number][] = [];
  private at: number;
  private found = new Map<number, NameAnswer>();
  private partial = false;
  private folders = 0;
  private files = 0;

  constructor(
    private image: DiskImage,
    private partition: number
  ) {
    const volume = image.volume(partition);
    if (!volume.fat) throw new EngineError('only FAT and exFAT volumes');
    // 앞서 찾은 것은 새로 다 찾을 때까지 남기고, 목록에 있는 것으로 치지 않음
    this.walk = new Walker(image, partition, '/', false);
    this.at = volume.info.first;
  }

  next(millis: number): DiskLostStep {
    const { image, partition } = this;
    const volume = image.volume(partition);
    const { first, last } = volume.info;
    const until = performance.now() + millis;
    let done = false;
    while (!done && performance.now() < until) {
      if (this.walk) this.listed();
      else if (this.at <= last && this.found.size < MAX_FOUND) {
        const to = Math.min(this.at + STEP - 1, last);
        const { result, damaged, past } = image.guard(() =>
          image.engine.call<{ entries: NameAnswer[] }>(
            'metas',
            image.id,
            volume.handle,
            this.at,
            to,
            0
          )
        );
        this.partial ||= damaged || past;
        for (const n of result.entries)
          if (n.meta && !this.known.has(n.addr) && n.name !== '..')
            this.found.set(n.addr, n);
        this.at = to + 1;
      } else {
        if (this.at <= last) this.partial = true;
        this.finish();
        done = true;
      }
    }
    return {
      read: Math.min(this.at, last) - first,
      total: last - first,
      folders: this.folders,
      files: this.files,
      partial: this.partial,
      done,
    };
  }

  /** 목록에서 이미 닿는 폴더 하나의 항목들 */
  private listed() {
    const step = this.walk!.next();
    if (!step) {
      this.walk = undefined;
      return;
    }
    for (const it of step.items) {
      if (it.inside) continue;
      this.known.add(it.inode);
      if (it.deleted && !it.dir) this.span(it);
    }
  }

  private span(it: Item) {
    for (const [block, count] of it.attr?.[8] ?? [])
      this.spans.push([block, block + count, String(it.inode), it.inode]);
  }

  private finish() {
    const { image, partition, found } = this;
    const volume = image.volume(partition);
    const root = `/${ORPHANS}`;
    // 찾은 폴더 안에 보이는 것은 맨 위에 따로 두지 않음
    const inside = new Set<number>();
    const folders = [...found.values()].filter(
      (n) => n.meta?.type === 2 && n.name !== '.'
    );
    const parent = new Map<number, number>();
    const top = (inode: number) => {
      for (let up = parent.get(inode); up !== undefined; up = parent.get(up))
        inode = up;
      return inode;
    };
    for (const folder of folders) {
      let entries: NameAnswer[];
      try {
        entries = image.guard(() =>
          image.engine.call<{ entries: NameAnswer[] }>(
            'dir',
            image.id,
            volume.handle,
            folder.addr
          )
        ).result.entries;
      } catch (error) {
        if (!(error instanceof EngineError)) throw error;
        continue;
      }
      for (const n of entries) {
        if (n.addr === folder.addr || !found.has(n.addr)) continue;
        // 서로를 가리키는 폴더는 고리의 한쪽을 맨 위에 남김
        if (inside.has(n.addr) || top(folder.addr) === n.addr) continue;
        inside.add(n.addr);
        parent.set(n.addr, folder.addr);
      }
    }
    // 상위 폴더를 모르는 것: 한 클러스터에는 한 폴더의 항목만 들어가므로 같은 클러스터의 것을 한 폴더로
    const groups = new Map<number, NameAnswer[]>();
    for (const n of found.values()) {
      if (inside.has(n.addr) || n.name === '.') continue;
      const cluster = volume.clusterOf(n.addr);
      const group = groups.get(cluster);
      if (group) group.push(n);
      else groups.set(cluster, [n]);
    }
    // 클러스터의 끝까지 찬 폴더는 뒤가 더 있었을 수 있음: 이어지는 조각을 모르고, 걸친 항목은 빠짐
    for (const [cluster, names] of groups) {
      const end = volume.firstEntry(cluster + 1);
      if (names.some((n) => n.addr >= end - MAX_SET)) this.partial = true;
    }
    const items: Item[] = image
      .guard(() =>
        [...groups].map(([cluster, names]) => {
          names = this.named(cluster, names);
          const path = childPath(root, `folder_${cluster}`);
          return {
            name: `folder_${cluster}`,
            path,
            dir: true,
            size: 0,
            deleted: true,
            inode: 0,
            inside: volume.items(names, path, -1, true),
          };
        })
      )
      .result.filter((it) => it.inside?.length);
    if (!items.length) {
      volume.adopt({ items, doubts: new Map() });
      return;
    }
    const before = volume.adopt({ items, doubts: new Map() });
    try {
      volume.adopt({ items, doubts: this.check() });
    } catch (error) {
      volume.adopt(before); // 확인하지 못한 것을 표시 없이 남기지 않게
      throw error;
    }
  }

  /**
   * 엔진이 빈 자리에서 준 것은 짧은 이름뿐: 폴더로 읽으면 긴 이름까지 줌
   * (FAT의 폴더는 자기 자신을 가리키는 "."으로 시작하므로 그것으로 읽고, 같은 항목일 때만 그 이름으로)
   */
  private named(cluster: number, names: NameAnswer[]): NameAnswer[] {
    const { image, partition } = this;
    const volume = image.volume(partition);
    if (volume.info.fs === 'exfat') return names;
    try {
      const { entries } = image.engine.call<{ entries: NameAnswer[] }>(
        'dir',
        image.id,
        volume.handle,
        volume.firstEntry(cluster)
      );
      const long = new Map(entries.map((n) => [n.addr, n.name]));
      return names.map((n) => ({ ...n, name: long.get(n.addr) ?? n.name }));
    } catch (error) {
      if (!(error instanceof EngineError)) throw error;
      return names;
    }
  }

  /** 찾은 모든 파일: 세고, 다른 지워진 파일과 겹치거나 내용이 이름과 다르면 표시 */
  private check(): Map<number, Item['doubt']> {
    const { image, partition } = this;
    const files: Item[] = [];
    const walk = new Walker(image, partition, `/${ORPHANS}`);
    for (let step = walk.next(); step; step = walk.next())
      for (const it of step.items) {
        if (it.dir) this.folders++;
        else {
          this.files++;
          files.push(it);
          this.span(it);
        }
      }
    if (walk.failed) this.partial = true;
    const shared = overlapping(this.spans);
    const doubts = new Map<number, Item['doubt']>();
    const head = new Uint8Array(CONTENT_HEAD);
    for (const it of files) {
      if (!it.size || it.elsewhere) continue;
      if (shared.has(String(it.inode))) doubts.set(it.inode, 'shared');
      else if (!it.overwritten) {
        // 다르게 포맷한 적이 있으면 이름은 맞는데 내용은 다른 파일의 것이 됨: 내용이 이름과 맞는 것만 표시 없이
        const known = typesOf(it.name);
        let fits = false;
        try {
          const n = image.read(partition, it, 0, head);
          fits = !!known?.has(detectContent(head.subarray(0, n)));
        } catch (error) {
          if (!(error instanceof EngineError)) throw error;
        }
        if (!fits) doubts.set(it.inode, 'unproven');
      }
    }
    return doubts;
  }
}
