/** 갤러리의 썸네일을 차례로 만듦: 보이는 것부터, 몇 개씩만 함께 */
import type { ThumbnailAnswer } from '@/workers/thumbnail.worker';
import type { PictureFault } from './pictures';
import { generateThumbnailInMainThread } from './thumbnail';

export interface Thumbnail {
  url?: string;
  /** 보이지만 온전하지 않음 */
  fault?: PictureFault;
  /** read: 파일을 읽지 못함 */
  problem?: 'large' | 'format' | 'read';
}

interface Item {
  key: string;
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
/**
 * 워커가 풀지 못하면 화면 쪽에서 다시 해 볼 형식
 * HEIC·TIFF는 바꿔서, 나머지는 잘린 사진도 있는 데까지 보여 주는 <img>로 (크롬의 워커는 통째로 실패함)
 */
const CONVERT: Record<string, string> = {
  heic: 'image/heic',
  tif: 'image/tiff',
  jpg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
  bmp: 'image/bmp',
  webp: 'image/webp',
};

export class ThumbnailLoader {
  private items = new Map<string, Item>();
  private idle: Worker[] = [];
  private running = 0;
  private converting: Promise<void> = Promise.resolve();
  private closed = false;

  constructor(private newWorker: () => Worker) {}

  /** 칸이 보임 (같은 파일이면 만들어 둔 것을 함께 씀), 돌려준 것으로 그만 봄을 알림 */
  show(key: string, size: number, read: () => Promise<File>) {
    let item = this.items.get(key);
    if (!item) {
      let settle!: Item['settle'];
      const done = new Promise<Thumbnail>((resolve) => (settle = resolve));
      item = { key, read, done, settle, users: 0, state: 'waiting' };
      // 읽기 전에 (E01 안의 큰 파일을 통째로 꺼내지 않게)
      if (size > MAX_BYTES) {
        item.state = 'done';
        settle({ problem: 'large' });
      }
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
        .then((made) => {
          this.running--;
          // 변환은 오래 걸리므로 다른 사진을 막지 않게 자리를 비우고
          if ('convert' in made) void this.convert(item, made);
          else this.finish(item, made);
          this.next();
        });
      if (this.running >= WORKERS) return;
    }
  }

  private finish(item: Item, thumbnail: Thumbnail) {
    item.state = 'done';
    item.url = thumbnail.url;
    if (this.closed && item.url) URL.revokeObjectURL(item.url);
    item.settle(thumbnail);
    this.trim();
  }

  private async make(
    item: Item
  ): Promise<
    Thumbnail | { file: File; convert: string; fault?: PictureFault }
  > {
    let file: File;
    try {
      file = await item.read();
    } catch {
      return { problem: 'read' };
    }
    const { blob, problem, fault, content = '' } = await this.shrink(file);
    if (blob) return { url: URL.createObjectURL(blob), fault };
    const convert = CONVERT[content];
    return problem === 'format' && convert
      ? { file, convert, fault }
      : { problem };
  }

  /** 브라우저가 풀지 못하는 형식을 하나씩 바꿈 */
  private async convert(
    item: Item,
    {
      file,
      convert,
      fault,
    }: { file: File; convert: string; fault?: PictureFault }
  ) {
    const before = this.converting;
    let free!: () => void;
    this.converting = new Promise<void>((resolve) => (free = resolve));
    await before;
    try {
      if (this.closed) return;
      if (!item.users) {
        // 그사이 지나감: 실패로 남기지 않고, 다시 보이면 처음부터
        if (this.items.get(item.key) === item) this.items.delete(item.key);
        return;
      }
      const url = await generateThumbnailInMainThread(file, convert).catch(
        () => null
      );
      this.finish(item, url ? { url, fault } : { problem: 'format' });
    } finally {
      free();
    }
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
