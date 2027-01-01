import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  inspectPicture,
  isPicture,
  lacksEnd,
  pictureSize,
  readTiff,
} from '@/utils/pictures';
import { ThumbnailLoader } from '@/utils/thumbnails';
import { photo, plainJpeg, tiff } from '../fixtures/photo';

const convert = vi.hoisted(() => vi.fn());
vi.mock('@/utils/thumbnail', () => ({
  generateThumbnailInMainThread: convert,
}));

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

describe('TIFF', () => {
  const info = (b: Buffer) => readTiff(new Blob([new Uint8Array(b)]));
  it('크기와 쪽수를 읽고, 서로를 가리키거나 잘린 것도 끝남', async () => {
    expect(await info(tiff(40, 30, 3))).toEqual({
      width: 40,
      height: 30,
      compression: 1,
      complete: true,
      pages: 3,
    });
    const loop = tiff(4, 4, 2);
    // 둘째 쪽의 다음이 첫 쪽을 가리킴
    const second = loop.readUInt32LE(8 + 2 + 9 * 12);
    loop.writeUInt32LE(8, second + 2 + 9 * 12);
    expect((await info(loop))?.pages).toBe(2);
    expect((await info(loop.subarray(0, 60)))?.complete).toBe(false);
    expect(await info(Buffer.from('not a tiff file'))).toBeUndefined();
  });
  it('내용이 파일 밖까지 이어진다고 적혔으면 잘린 것', async () => {
    const whole = tiff(40, 30, 1);
    expect((await info(whole.subarray(0, whole.length - 1)))?.complete).toBe(
      false
    );
  });
  it('아주 크다고 적은 TIFF와 HEIC도 풀기 전에 알아봄', async () => {
    const large = async (b: Buffer) =>
      (await inspectPicture(new Blob([new Uint8Array(b)]))).large;
    const big = tiff(4, 4, 1);
    big.writeUInt32LE(30_000, 8 + 2 + 8);
    big.writeUInt32LE(30_000, 8 + 2 + 12 + 8);
    expect(await large(big)).toBe(true);
    const heic = (w: number, h: number) => {
      const b = Buffer.alloc(80);
      b.writeUInt32BE(24, 0);
      b.write('ftypheic', 4, 'latin1');
      for (const [at, x, y] of [
        [30, 512, 512],
        [56, w, h],
      ]) {
        b.write('ispe', at, 'latin1');
        b.writeUInt32BE(x, at + 8);
        b.writeUInt32BE(y, at + 12);
      }
      return b;
    };
    expect(await large(heic(20_000, 20_000))).toBe(true);
    expect(await large(heic(4032, 3024))).toBe(false);
  });
});

describe('끝부분이 없는 사진', () => {
  const lacks = (b: Uint8Array) => lacksEnd(new Blob([new Uint8Array(b)]));
  it('JPEG와 PNG의 끝 표시로 알아보고, EXIF 썸네일의 끝 표시에 속지 않음', async () => {
    const jpg = photo(1, plainJpeg);
    expect(await lacks(jpg)).toBe(false);
    expect(await lacks(jpg.subarray(0, jpg.length - 2))).toBe(true);
    // 헤더까지만 남음
    expect(await lacks(jpg.subarray(0, 400))).toBe(true);
    const png = fixture('sample.png');
    expect(await lacks(png)).toBe(false);
    expect(await lacks(png.subarray(0, png.length - 5))).toBe(true);
  });
  it('뒤에 다른 데이터가 길게 붙은 사진은 온전함, 모르는 형식은 모른다고 하지 않음', async () => {
    const motion = Buffer.concat([plainJpeg, Buffer.alloc(300_000, 1)]);
    expect(await lacks(motion)).toBe(false);
    expect(await lacks(Buffer.from('GIF89a......'))).toBe(false);
    expect(await lacks(new Uint8Array())).toBe(false);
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
    const shown = Array.from({ length: 10 }, (_, i) => l.show(`${i}`, 1, read));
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
    const bad = l.show('bad', 1, () =>
      Promise.reject(new Error('DISK_READ_FAILED'))
    );
    const stuck = l.show('stuck', 1, read);
    expect(await bad.done).toEqual({ problem: 'read' });
    await vi.advanceTimersByTimeAsync(20_000);
    expect(await stuck.done).toMatchObject({ problem: 'format' });
    expect(FakeWorker.all[0].dead).toBe(true);
    const next = l.show('next', 1, read);
    await vi.advanceTimersByTimeAsync(1);
    answer({ problem: 'large' });
    expect(await next.done).toEqual({ problem: 'large' });
    l.close();
  });

  it('변환을 기다리다 지나간 것은 실패로 남지 않고, 그동안 다른 사진은 나옴', async () => {
    let free = () => {};
    convert.mockReset();
    convert.mockImplementationOnce(
      () => new Promise((done) => (free = () => done('data:1')))
    );
    convert.mockResolvedValue('data:2');
    const l = loader();
    const heic = { problem: 'format', content: 'heic' };
    const first = l.show('1.heic', 1, read);
    const second = l.show('2.heic', 1, read);
    await tick();
    answer(heic);
    await tick();
    // 변환하는 동안에도
    const jpg = l.show('a.jpg', 1, read);
    await tick();
    answer({ blob: new Blob() });
    expect((await jpg.done).url).toBeDefined();
    second.hide();
    free();
    expect(await first.done).toEqual({ url: 'data:1' });
    await tick();
    expect(convert).toHaveBeenCalledTimes(1);
    const again = l.show('2.heic', 1, read);
    await tick();
    answer(heic);
    expect(await again.done).toEqual({ url: 'data:2' });
    l.close();
  });

  it('너무 큰 파일은 읽지도 않음', async () => {
    read.mockClear();
    const l = loader();
    expect(await l.show('big', 300 * 1024 * 1024, read).done).toEqual({
      problem: 'large',
    });
    expect(read).not.toHaveBeenCalled();
    l.close();
  });
});
