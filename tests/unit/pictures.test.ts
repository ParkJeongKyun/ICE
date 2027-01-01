import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  inspectPicture,
  isPicture,
  lacksEnd,
  pictureSize,
  readJpeg,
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
    // 머리가 덮였으면 크기를 모르는 것
    const broken = png.slice(0, 64).fill(7, 8);
    expect(pictureSize(broken)).toBeUndefined();
    expect(pictureSize(bmp.slice().fill(7, 2))).toBeUndefined();
    for (let n = 0; n < 40; n++) {
      pictureSize(png.subarray(0, n));
    }
    expect(pictureSize(new Uint8Array(100))).toBeUndefined();
    const webp = new Uint8Array(30);
    const w = new DataView(webp.buffer);
    webp.set(Buffer.from('RIFF....WEBPVP8 '));
    w.setUint16(26, 16_383, true);
    w.setUint16(28, 9_000, true);
    expect(pictureSize(webp)).toEqual({ width: 16_383, height: 9_000 });
    webp.set(Buffer.from('VP8L'), 12);
    w.setUint32(21, (8_999 << 14) | 16_382, true);
    expect(pictureSize(webp)).toEqual({ width: 16_383, height: 9_000 });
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

describe('JPEG의 구조', () => {
  const read = (...parts: Uint8Array[]) =>
    readJpeg(new Blob(parts.map((p) => new Uint8Array(p))));
  it('EXIF가 아주 길어도 크기와 내용의 시작을 찾음', async () => {
    const { size, scan } = await read(plainJpeg);
    expect(size).toEqual({
      width: expect.any(Number),
      height: expect.any(Number),
    });
    const filler = Buffer.alloc(65_537, 0x20);
    filler.set([0xff, 0xe1, 0xff, 0xff]);
    const long = await read(
      plainJpeg.subarray(0, 2),
      ...Array<Buffer>(9).fill(filler),
      plainJpeg.subarray(2)
    );
    expect(long).toEqual({ size, scan: scan! + 9 * 65_537 });
  });
  it('FF로 채워졌거나 길이가 0인 조각이 이어져도 바로 끝남', async () => {
    const start = performance.now();
    const head = new Uint8Array([0xff, 0xd8]);
    expect(await read(head, new Uint8Array(5_000_000).fill(0xff))).toEqual({
      ended: true,
    });
    const zero = Uint8Array.from({ length: 400_000 }, (_, i) =>
      i % 4 === 0 ? 0xff : i % 4 === 1 ? 0xe0 : 0
    );
    expect(await read(head, zero)).toEqual({});
    const small = Uint8Array.from(
      { length: 4_000_000 },
      (_, i) => [0xff, 0xe0, 0, 2][i % 4]
    );
    expect(await read(head, small)).toEqual({});
    expect(performance.now() - start).toBeLessThan(3000);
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
  it('GIF는 끝 표시, 압축하지 않은 BMP는 적힌 크기로', async () => {
    const gif = Buffer.concat([
      Buffer.from('GIF89a'),
      // 2×2, 색 두 개
      Buffer.from([2, 0, 2, 0, 0x80, 0, 0, 0, 0, 0, 255, 255, 255]),
      // 설명에 끝 표시(3B)와 같은 바이트가 있어도
      Buffer.from([0x21, 0xfe, 3, 0x3b, 0x3b, 0x3b, 0]),
      Buffer.from([0x2c, 0, 0, 0, 0, 2, 0, 2, 0, 0, 2, 2, 0x8c, 0x0a, 0]),
      Buffer.from([0x3b]),
    ]);
    expect(await lacks(gif)).toBe(false);
    for (const n of [1, 3, 15, 20])
      expect(await lacks(gif.subarray(0, gif.length - n))).toBe(true);
    const bmp = Buffer.alloc(54 + 12 * 10);
    bmp.write('BM');
    bmp.writeUInt32LE(54, 10);
    bmp.writeUInt32LE(40, 14);
    bmp.writeInt32LE(3, 18);
    bmp.writeInt32LE(-10, 22);
    bmp.writeUInt16LE(24, 28);
    expect(await lacks(bmp)).toBe(false);
    expect(await lacks(bmp.subarray(0, 100))).toBe(true);
    // 압축한 것은 모름
    bmp.writeUInt32LE(1, 30);
    expect(await lacks(bmp.subarray(0, 100))).toBe(false);
  });
  it('뒤에 다른 데이터가 길게 붙은 사진은 온전함, 모르는 형식은 모른다고 하지 않음', async () => {
    const motion = Buffer.concat([plainJpeg, Buffer.alloc(300_000, 1)]);
    expect(await lacks(motion)).toBe(false);
    expect(await lacks(Buffer.from('BM 으로 시작하는 글'))).toBe(false);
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

  it('워커가 풀지 못한 잘린 사진은 화면 쪽에서 있는 데까지, 끝부분이 없다고 알림', async () => {
    convert.mockReset();
    convert.mockResolvedValueOnce('data:1').mockResolvedValueOnce(null);
    const l = loader();
    const cut = l.show('cut.jpg', 1, read);
    await tick();
    answer({ problem: 'format', content: 'jpg', fault: 'cut' });
    expect(await cut.done).toEqual({ url: 'data:1', fault: 'cut' });
    const broken = l.show('broken.jpg', 1, read);
    await tick();
    answer({ problem: 'format', content: 'jpg', fault: 'cut' });
    expect(await broken.done).toEqual({ problem: 'format' });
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
