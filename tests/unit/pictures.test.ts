import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { isPicture, pictureSize, tiffPages } from '@/utils/pictures';
import { ThumbnailLoader } from '@/utils/thumbnails';
import { tiff } from '../fixtures/photo';

const fixture = (name: string) =>
  new Uint8Array(readFileSync(join(__dirname, '../fixtures', name)));

describe('사진·그림 찾기', () => {
  it('확장자나, 확인한 내용으로', () => {
    const file = (name: string, content?: string) =>
      isPicture({ name, dir: false, content });
    expect(
      ['a.JPG', 'a.jpeg', 'b.heic', 'c.tif', 'd.webp'].every((n) => file(n))
    ).toBe(true);
    expect([file('a.txt'), file('a.jpg.txt'), file('jpg')]).toEqual([
      false,
      false,
      false,
    ]);
    expect([file('a.txt', 'png'), file('a.txt', 'pdf')]).toEqual([true, false]);
    expect(isPicture({ name: 'a.jpg', dir: true })).toBe(false);
  });

  it('머리에 적힌 크기를 읽고, 잘렸거나 모르면 모른다고 함', () => {
    expect(pictureSize(fixture('sample.jpg'))).toEqual({
      width: expect.any(Number),
      height: expect.any(Number),
    });
    const png = fixture('sample.png');
    const size = pictureSize(png)!;
    expect(size.width).toBe(
      new DataView(png.buffer, png.byteOffset).getUint32(16)
    );
    const gif = new Uint8Array([...Buffer.from('GIF89a'), 0x40, 1, 0xf0, 0]);
    expect(pictureSize(gif)).toEqual({ width: 320, height: 240 });
    const bmp = new Uint8Array(26);
    bmp.set(Buffer.from('BM'));
    const view = new DataView(bmp.buffer);
    view.setUint32(14, 40, true);
    view.setInt32(18, 800, true);
    view.setInt32(22, -600, true);
    expect(pictureSize(bmp)).toEqual({ width: 800, height: 600 });
    for (let n = 0; n < 40; n++) {
      pictureSize(png.subarray(0, n));
      pictureSize(fixture('sample.jpg').subarray(0, n));
    }
    expect(pictureSize(new Uint8Array(100))).toBeUndefined();
    // 길이가 0인 표시가 이어져도 끝남
    expect(
      pictureSize(
        new Uint8Array([
          0xff,
          0xd8,
          ...Array(50).fill([0xff, 0xe0, 0, 0]).flat(),
        ])
      )
    ).toBeUndefined();
  });
});

describe('TIFF의 쪽수', () => {
  it('쪽을 세고, 서로를 가리키거나 잘린 것도 끝남', async () => {
    const pages = (b: Buffer) => tiffPages(new Blob([new Uint8Array(b)]));
    expect(await pages(tiff(4, 4, 3))).toBe(3);
    expect(await pages(tiff(4, 4, 1))).toBe(1);
    const loop = tiff(4, 4, 2);
    // 둘째 쪽의 다음이 첫 쪽을 가리킴
    const second = loop.readUInt32LE(8 + 2 + 9 * 12);
    loop.writeUInt32LE(8, second + 2 + 9 * 12);
    expect(await pages(loop)).toBe(2);
    expect(await pages(loop.subarray(0, 60))).toBe(1);
    expect(await pages(Buffer.from('not a tiff file'))).toBe(1);
  });
});

describe('썸네일 만들기', () => {
  /** 답을 마음대로 주는 워커 */
  class FakeWorker {
    static all: FakeWorker[] = [];
    onmessage: ((e: { data: unknown }) => void) | null = null;
    onerror: (() => void) | null = null;
    dead = false;
    constructor() {
      FakeWorker.all.push(this);
    }
    postMessage = vi.fn();
    terminate = () => (this.dead = true);
  }
  const answer = (data: object) =>
    FakeWorker.all
      .filter((w) => w.onmessage && !w.dead)
      .forEach((w) => w.onmessage!({ data }));
  const tick = () => new Promise((done) => setTimeout(done));
  let n = 0;
  const made: string[] = [];
  const gone: string[] = [];
  const loader = () => {
    FakeWorker.all = [];
    made.length = gone.length = 0;
    vi.stubGlobal('URL', {
      createObjectURL: () => (made.push(`u${++n}`), `u${n}`),
      revokeObjectURL: (u: string) => gone.push(u),
    });
    return new ThumbnailLoader(() => new FakeWorker() as unknown as Worker);
  };
  const read = vi.fn(async () => new File(['x'], 'a.jpg'));
  afterEach(() => vi.useRealTimers());

  it('셋씩만 만들고, 시작하기 전에 지나간 것은 읽지 않음', async () => {
    read.mockClear();
    const l = loader();
    const shown = Array.from({ length: 10 }, (_, i) => l.show(`${i}`, read));
    await tick();
    expect(read).toHaveBeenCalledTimes(3);
    shown.slice(3, 9).forEach((s) => s.hide());
    answer({ blob: new Blob() });
    await tick();
    expect(read).toHaveBeenCalledTimes(4);
    answer({ blob: new Blob() });
    expect((await shown[9].done).url).toBeDefined();
    expect(FakeWorker.all.length).toBeLessThanOrEqual(3);
    l.close();
    expect(new Set(gone)).toEqual(new Set(made));
    expect(FakeWorker.all.every((w) => w.dead)).toBe(true);
  });

  it('읽지 못한 것, 멈춘 워커는 그 칸만 실패하고 다음으로', async () => {
    vi.useFakeTimers();
    const l = loader();
    const bad = l.show('bad', () =>
      Promise.reject(new Error('DISK_READ_FAILED'))
    );
    const stuck = l.show('stuck', read);
    expect(await bad.done).toEqual({ problem: 'read' });
    await vi.advanceTimersByTimeAsync(20_000);
    expect(await stuck.done).toMatchObject({ problem: 'format' });
    expect(FakeWorker.all[0].dead).toBe(true);
    const next = l.show('next', read);
    await vi.advanceTimersByTimeAsync(1);
    answer({ problem: 'large' });
    expect(await next.done).toEqual({ problem: 'large' });
    l.close();
  });
});
