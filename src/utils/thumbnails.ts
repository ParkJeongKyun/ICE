/** 갤러리의 썸네일을 차례로 만듦: 보이는 것부터, 몇 개씩만 함께 */
import type { ThumbnailAnswer } from '@/workers/thumbnail.worker';
import { generateThumbnailInMainThread } from './thumbnail';

export interface Thumbnail {
  url?: string;
  /** read: 파일을 읽지 못함 */
  problem?: 'large' | 'format' | 'read';
}

interface Item {
  read: () => Promise<File>;
  done: Promise<Thumbnail>;
  settle: (thumbnail: Thumbnail) => void;
  /** 보고 있는 칸의 수 */
  users: number;
  state: 'waiting' | 'running' | 'done';
  url?: string;
}

const WORKERS = 3;
/** 보지 않는 썸네일을 이만큼까지 남겨 둠 (되돌아가도 바로 보이게) */
const KEEP = 400;
/** 이보다 큰 파일은 읽지 않음 (보통 사진은 수십 MB까지) */
const MAX_BYTES = 200 * 1024 * 1024;
/** 조작된 그림을 푸느라 멈춘 워커를 버리는 시간 */
const TIMEOUT_MS = 15_000;
/** 크롬·파이어폭스가 풀지 못하는 형식: 이미 있는 변환 기능으로 */
const CONVERT: Record<string, string> = {
  heic: 'image/heic',
  tif: 'image/tiff',
};

export class ThumbnailLoader {
  private items = new Map<string, Item>();
  private idle: Worker[] = [];
  private running = 0;
  private converting: Promise<unknown> = Promise.resolve();
  private closed = false;

  constructor(private newWorker: () => Worker) {}

  /** 칸이 보임 (같은 파일이면 만들어 둔 것을 함께 씀), 돌려준 것으로 그만 봄을 알림 */
  show(key: string, read: () => Promise<File>) {
    let item = this.items.get(key);
    if (!item) {
      let settle!: Item['settle'];
      const done = new Promise<Thumbnail>((resolve) => (settle = resolve));
      item = { read, done, settle, users: 0, state: 'waiting' };
    }
    // 마지막에 본 것이 뒤로 (오래 안 본 것부터 버림)
    this.items.delete(key);
    this.items.set(key, item);
    item.users++;
    this.next();
    const shown = item;
    return {
      done: item.done,
      hide: () => {
        shown.users--;
        // 아직 시작하지 않은 것은 만들지 않음 (빠르게 지나간 것을 다 읽지 않게)
        if (!shown.users && shown.state === 'waiting') this.items.delete(key);
        this.trim();
      },
    };
  }

  close() {
    this.closed = true;
    for (const worker of this.idle) worker.terminate();
    this.idle = [];
    for (const { url } of this.items.values())
      if (url) URL.revokeObjectURL(url);
    this.items.clear();
  }

  private trim() {
    let extra = this.items.size - KEEP;
    for (const [key, item] of this.items) {
      if (extra <= 0) return;
      if (item.users || item.state !== 'done') continue;
      if (item.url) URL.revokeObjectURL(item.url);
      this.items.delete(key);
      extra--;
    }
  }

  private next() {
    if (this.closed || this.running >= WORKERS) return;
    for (const item of this.items.values()) {
      if (item.state !== 'waiting' || !item.users) continue;
      item.state = 'running';
      this.running++;
      void this.make(item)
        .catch((): Thumbnail => ({ problem: 'format' }))
        .then((thumbnail) => {
          this.running--;
          item.state = 'done';
          item.url = thumbnail.url;
          if (this.closed && item.url) URL.revokeObjectURL(item.url);
          item.settle(thumbnail);
          this.trim();
          this.next();
        });
      if (this.running >= WORKERS) return;
    }
  }

  private async make(item: Item): Promise<Thumbnail> {
    let file: File;
    try {
      file = await item.read();
    } catch {
      return { problem: 'read' };
    }
    if (file.size > MAX_BYTES) return { problem: 'large' };
    const { blob, problem, content = '' } = await this.shrink(file);
    if (blob) return { url: URL.createObjectURL(blob) };
    const type = CONVERT[content];
    if (problem !== 'format' || !type) return { problem };
    // 변환은 무거우므로 하나씩, 지나갔으면 하지 않음
    const converted = this.converting.then(() =>
      item.users && !this.closed
        ? generateThumbnailInMainThread(file, type)
        : null
    );
    this.converting = converted.catch(() => undefined);
    const url = await converted;
    return url ? { url } : { problem };
  }

  private shrink(file: File): Promise<ThumbnailAnswer> {
    const worker = this.idle.pop() ?? this.newWorker();
    return new Promise((resolve) => {
      const finish = (answer: ThumbnailAnswer, healthy: boolean) => {
        clearTimeout(timer);
        worker.onmessage = worker.onerror = null;
        if (healthy && !this.closed) this.idle.push(worker);
        else worker.terminate();
        resolve(answer);
      };
      const timer = setTimeout(
        () => finish({ problem: 'format' }, false),
        TIMEOUT_MS
      );
      worker.onmessage = ({ data }) => finish(data, true);
      worker.onerror = () => finish({ problem: 'format' }, false);
      worker.postMessage({ file });
    });
  }
}
