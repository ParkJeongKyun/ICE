/** 열린 이미지 하나: 파티션, 폴더 목록, 파일 읽기 */
import type {
  DiskFileExtents,
  DiskPartition,
  DiskUnlockResult,
} from '@/types/worker/analysis.worker.types';
import {
  EngineError,
  FAULT,
  ImageFault,
  type DiskSource,
  type Engine,
  type OpenAnswer,
} from './engine';
import { ewfInfo, ewfProblem, isEwf, orderSegments } from './ewf';
import { readLayout, type Layout } from './layout';
import { Wof } from './wof';
import { Volume, type Item, type Kept, type Listing } from './volume';

/** "DCIM/" → "/DCIM", "" → "/" */
const cleanPath = (path: string) =>
  `/${path.split('/').filter(Boolean).join('/')}`;

/** 복구 키를 빈칸으로 나누거나 붙여 적어도 되게 (엔진은 여섯 자리마다 -가 있어야 알아봄) */
const withDashes = (secret: string) => {
  const digits = secret.replace(/[\s-]/g, '');
  return /^\d{48}$/.test(digits) ? digits.match(/\d{6}/g)!.join('-') : secret;
};

export class DiskImage {
  readonly size: number;
  readonly ewf: boolean;
  readonly info: Record<string, string>;
  layout!: Layout;
  private volumes = new Map<number, Volume>();
  /** 파티션마다 빈 자리에서 찾은 것 */
  private kept = new Map<number, Kept>();
  /** 읽지 못한 적이 있어 다시 열어야 함 */
  private stale = false;
  /** 마지막으로 읽은 압축 파일 (조각의 위치를 다시 읽지 않게) */
  private wof?: Wof;
  /** 잠금을 푼 BitLocker 볼륨: 시작 자리 → 푼 방법 */
  private unlocked = new Map<
    number,
    Pick<DiskPartition, 'unlocked' | 'mixed'>
  >();
  /** 한 번이라도 E01의 손상된 조각을 읽음 */
  corrupt = false;

  constructor(
    readonly engine: Engine,
    readonly id: number,
    files: DiskSource[]
  ) {
    const ewf = isEwf(files[0]);
    const parts = ewf ? orderSegments(files) : files;
    let answer: OpenAnswer;
    try {
      answer = engine.open(id, parts, ewf);
    } catch (error) {
      throw ewfProblem(error);
    }
    this.size = answer.size;
    this.ewf = answer.ewf;
    this.info = ewf ? ewfInfo(answer.info, parts[0]) : {};
    try {
      this.readLayout();
    } catch (error) {
      engine.close(id);
      throw error;
    }
  }

  private readLayout() {
    const { engine, id } = this;
    // 다른 곳을 읽다가 만난 손상을 시작 부분의 것으로 알리지 않게 (잠금을 풀고 다시 읽을 때)
    const before = this.corrupt;
    this.corrupt = false;
    try {
      this.layout = this.guard(() =>
        readLayout(engine, id, this.size, (offset, length) => {
          const b = new Uint8Array(length);
          const n =
            offset < this.size ? engine.fill('raw', [id], offset, b) : 0;
          return b.subarray(0, Math.max(n, 0));
        })
      ).result;
      if (this.corrupt) this.layout.notes.push('startCorrupt');
    } finally {
      this.corrupt ||= before;
    }
    if (this.info.read_errors) this.layout.notes.push('readErrors');
    for (const p of this.layout.partitions) {
      Object.assign(p, this.unlocked.get(p.start));
      if (p.fs && !p.label) {
        const label = this.guard(() => this.volume(p.index).label()).result;
        if (label) p.label = label;
      }
    }
  }

  /**
   * BitLocker 파티션의 잠금을 풂. 디스크의 자리는 그대로이고 내용만 복호화되어 읽히므로
   * 파티션을 다시 알아보면 보통 볼륨으로 나옴 (secret이 비면 키가 필요한지만 알아봄)
   */
  unlock(index: number, secret: string): DiskUnlockResult {
    const p = this.layout.partitions.find((q) => q.index === index);
    // 거듭 풀어도 그대로 (다시 여는 중에 겹쳐 물을 수 있음)
    if (p?.unlocked) return { state: 'open' };
    if (p?.kind !== 'BitLocker') throw new EngineError('not a locked volume');
    const { start, size } = p;
    const { result } = this.guard(() =>
      this.engine.unlock(this.id, { start, size, secret: withDashes(secret) })
    );
    const { state, text, mixed } = result;
    if (state !== 'open') {
      const keyId = /[0-9A-F]{8}(-[0-9A-F]{4}){3}-[0-9A-F]{12}/i.exec(
        text
      )?.[0];
      return { state, ...(keyId && { keyId }) };
    }
    this.unlocked.set(start, {
      unlocked: /recovery/i.test(text)
        ? 'recovery'
        : /password/i.test(text)
          ? 'password'
          : 'clear',
      ...(mixed && { mixed }),
    });
    try {
      this.readLayout();
    } catch (error) {
      if (!(error instanceof EngineError)) throw error;
      // 파티션 표 없이 볼륨 하나인데 안의 파일시스템을 모름 (ReFS 등): 풀리기는 했으므로 잠겼다고 하지 않음
      Object.assign(p, this.unlocked.get(start), {
        kind: undefined,
        encrypted: undefined,
      });
    }
    return { state };
  }

  close() {
    this.engine.close(this.id);
  }

  /**
   * 하는 동안 이미지를 읽지 못했으면 결과를 버리고 ImageFault로 (읽지 못한 것을 빈 폴더나 0으로 보이지 않게)
   * damaged: E01의 손상된 조각을 읽음, past: 이미지 끝을 넘어 읽음 (잘린 이미지)
   */
  guard<T>(work: () => T): { result: T; damaged: boolean; past: boolean } {
    this.refresh();
    this.engine.number('faults', this.id);
    let failed: { error: unknown } | undefined;
    let result: T | undefined;
    try {
      result = work();
    } catch (error) {
      failed = { error };
    }
    const faults = this.engine.number('faults', this.id);
    if (faults & FAULT.corrupt) this.corrupt = true;
    if (faults & FAULT.read) {
      throw this.broken();
    }
    if (failed) throw failed.error;
    return {
      result: result as T,
      damaged: !!(faults & FAULT.corrupt),
      past: !!(faults & FAULT.past),
    };
  }

  /** 읽지 못한 적이 있으면 엔진에서 다시 엶 (아직도 읽지 못하면 오류) */
  private refresh() {
    if (!this.stale) return;
    try {
      this.engine.reopen(this.id);
    } catch {
      throw new ImageFault('image could not be read');
    }
    this.stale = false;
  }

  private broken(): ImageFault {
    this.volumes.clear();
    this.stale = true;
    return new ImageFault('image could not be read');
  }

  partition(index: number): DiskPartition {
    const p = this.layout.partitions.find((p) => p.index === index);
    if (!p) throw new EngineError('no such partition');
    if (!p.fs) throw new EngineError('unsupported or unknown filesystem');
    return p;
  }

  volume(index: number): Volume {
    this.refresh();
    let volume = this.volumes.get(index);
    if (!volume) {
      let kept = this.kept.get(index);
      if (!kept)
        this.kept.set(index, (kept = { items: [], doubts: new Map() }));
      const { start, volume: order = 0, mixed } = this.partition(index);
      this.engine.number('faults', this.id);
      let failed: { error: unknown } | undefined;
      try {
        volume = new Volume(
          this.engine,
          this.id,
          start,
          kept,
          start + order,
          mixed
        );
      } catch (error) {
        failed = { error };
      }
      // 어떤 파일시스템인지 알아보며 이미지 밖까지 읽어 보므로, 그 표시가 다음에 읽는 파일의 것이 되지 않게
      const faults = this.engine.number('faults', this.id);
      if (faults & FAULT.corrupt) this.corrupt = true;
      if (faults & FAULT.read) throw this.broken();
      if (failed) throw failed.error;
      this.volumes.set(index, volume!);
    }
    return volume!;
  }

  list(index: number, path: string): Listing {
    return this.guard(() => this.volume(index).list(cleanPath(path))).result;
  }

  item(index: number, path: string): Item {
    return this.guard(() => this.volume(index).find(cleanPath(path))).result;
  }

  /** 파일 내용의 이미지 안 위치 (잘린 이미지에 없는 부분은 0 구간으로, 그 크기는 missing) */
  extents(index: number, it: Item): DiskFileExtents {
    const { result } = this.guard(() => this.volume(index).extents(it));
    // 잠금을 푼 볼륨은 이미지 파일을 잘라 쓰면 암호화된 내용이 나오므로 엔진으로 읽게 함
    if (!result || this.partition(index).unlocked)
      return { size: it.size, extents: null, missing: 0 };
    const extents: NonNullable<DiskFileExtents['extents']> = [];
    let missing = 0;
    const add = (offset: number, length: number, zero?: boolean) => {
      if (length <= 0) return;
      const last = extents[extents.length - 1];
      if (zero && last?.zero) last.length += length;
      else
        extents.push(zero ? { offset: 0, length, zero } : { offset, length });
    };
    for (const { offset, length, zero } of result) {
      if (zero) {
        add(0, length, true);
        continue;
      }
      const inside = Math.min(length, Math.max(this.size - offset, 0));
      add(offset, inside);
      add(0, length - inside, true);
      missing += length - inside;
    }
    return { size: it.size, extents, missing };
  }

  /** 파일의 offset부터 target을 채움 (읽은 크기, 파일 끝이면 짧게) */
  read(index: number, it: Item, offset: number, target: Uint8Array): number {
    const want = target.subarray(
      0,
      Math.max(0, Math.min(target.length, it.size - offset))
    );
    if (!want.length) return 0;
    const { result, past, damaged } = this.guard(() => {
      const volume = this.volume(index);
      const extents = volume.extents(it);
      if (extents) return this.readExtents(extents, offset, want);
      if (it.wof) {
        if (this.wof?.item !== it)
          this.wof = new Wof(this.engine, it, volume.place(it, it.wof.attr));
        return this.wof.read(offset, want);
      }
      const n = this.engine.fill(
        'read',
        volume.place(it, it.attr!),
        offset,
        want
      );
      if (n < want.length) throw new EngineError('file could not be read');
      return n;
    });
    // 손상되거나 없는 곳은 0으로 읽히므로, 그것을 내용인 것처럼 내주지 않음
    if (past) throw new EngineError('content is outside the image');
    if (damaged) throw new EngineError('content is in a damaged part of E01');
    return result;
  }

  private readExtents(
    extents: NonNullable<ReturnType<Volume['extents']>>,
    offset: number,
    target: Uint8Array
  ): number {
    let at = 0;
    let done = 0;
    for (const e of extents) {
      if (done === target.length) break;
      const from = offset + done - at;
      at += e.length;
      if (from >= e.length) continue;
      const part = target.subarray(
        done,
        done + Math.min(target.length - done, e.length - from)
      );
      if (e.zero) part.fill(0);
      else if (
        this.engine.fill('raw', [this.id], e.offset + from, part) < part.length
      )
        throw new EngineError('content is outside the image');
      done += part.length;
    }
    return done;
  }

  /**
   * 디스크 전체에서 읽음 (damaged: 0으로 채운 손상된 조각이 섞임)
   * stored: 잠금을 푼 볼륨도 이미지에 적힌 그대로 (취득할 때의 해시와 비교할 때)
   */
  raw(offset: number, target: Uint8Array, stored = false) {
    const { result, damaged } = this.guard(() =>
      offset >= this.size
        ? 0
        : this.engine.fill(stored ? 'stored' : 'raw', [this.id], offset, target)
    );
    return { read: Math.max(result, 0), damaged };
  }
}
