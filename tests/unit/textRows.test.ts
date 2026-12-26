/** 글을 화면의 줄로 나누기: 앞으로 읽든 뒤로 읽든 같은 줄, 빠지거나 겹치는 바이트가 없음 */
import { describe, expect, it } from 'vitest';
import type { TextEncoding } from '@/utils/textDecode';
import { TextRows } from '@/utils/textRows';

const WIDTH = 20;
// 한글과 그림 글자는 두 칸
const widthOf = (c: string) => (c.codePointAt(0)! > 0x7f ? 2 : 1);
const utf8 = (s: string) => new TextEncoder().encode(s);
const utf16 = (s: string) => {
  const b = new Uint8Array(s.length * 2);
  for (let i = 0; i < s.length; i++) {
    b[i * 2] = s.charCodeAt(i) & 0xff;
    b[i * 2 + 1] = s.charCodeAt(i) >> 8;
  }
  return b;
};
const random = (seed: number) => () =>
  (seed = (seed * 1103515245 + 12345) & 0x7fffffff) >> 8;
const sample = (length: number, seed = 5) => {
  const next = random(seed);
  let text = '';
  while (text.length < length)
    text +=
      ['한글abc😀', 'plain text ', '\t'][next() % 3].repeat(next() % 9) +
      ['\n', '\r\n', '\r', '\n\n'][next() % 4];
  return text;
};
const rowsOf = (bytes: Uint8Array<ArrayBuffer>, encoding: TextEncoding) =>
  new TextRows(new Blob([bytes]), encoding, WIDTH, widthOf);

describe.each([
  ['utf-8', utf8],
  ['utf-16le', utf16],
] as const)('%s', (encoding, encode) => {
  const text = sample(200_000);
  const bytes = encode(text);
  const rows = rowsOf(bytes, encoding);

  it('끝까지 이으면 원래 글이고, 폭을 넘지 않음', async () => {
    const all = await rows.from(0, Infinity);
    expect(all[0].start).toBe(0);
    expect(all[all.length - 1].end).toBe(bytes.length);
    let joined = '';
    for (const [i, r] of all.entries()) {
      if (i) expect(r.start).toBe(all[i - 1].end);
      expect(r.at).toHaveLength(r.text.length + 1);
      expect(
        [...r.text].reduce((w, c) => w + widthOf(c), 0)
      ).toBeLessThanOrEqual(WIDTH);
      joined += r.text;
    }
    expect(joined === text.replace(/[\r\n]/g, '')).toBe(true);
  });

  it('뒤로 읽은 줄, 아무 바이트가 든 줄도 앞으로 읽은 것과 같음', async () => {
    const all = await rows.from(0, Infinity);
    const next = random(9);
    for (let n = 0; n < 60; n++) {
      const i = next() % all.length;
      const count = 1 + (next() % 40);
      expect(await rows.before(all[i].end, count)).toEqual(
        all.slice(Math.max(0, i + 1 - count), i + 1)
      );
      const inside = all[i].start + (next() % (all[i].end - all[i].start));
      expect(await rows.rowAt(inside)).toBe(all[i].start);
    }
    expect(await rows.before(0, 5)).toEqual([]);
  });
});

it('CP949: 두 바이트 글자 가운데에서 시작하지 않음', async () => {
  // "가" B0 A1, "각" B0 A2
  const line = [0xb0, 0xa1, 0xb0, 0xa2, 0x20, 0x31, 0x0a];
  const bytes = Uint8Array.from({ length: 7 * 20_000 }, (_, i) => line[i % 7]);
  const rows = rowsOf(bytes, 'cp949');
  for (const at of [70_001, 70_002, 70_003, 99_999]) {
    const start = await rows.rowAt(at);
    expect(start).toBe(at - (at % 7));
    expect((await rows.from(start, 1))[0].text).toMatch(/^.. 1$/);
  }
});

it('줄 바꿈이 없는 큰 파일도 이어지고, 깨진 글자가 생기지 않음', async () => {
  const bytes = utf8('가나다라마바사'.repeat(60_000));
  const rows = rowsOf(bytes, 'utf-8');
  const last = await rows.before(bytes.length, 30);
  expect(last).toHaveLength(30);
  expect(last[29].end).toBe(bytes.length);
  expect(last.map((r) => r.text).join('')).not.toContain('\uFFFD');
  const middle = await rows.rowAt(bytes.length / 2);
  const forward = await rows.from(middle, 5);
  const back = await rows.before(middle, 5);
  expect(back[4].end).toBe(forward[0].start);
  expect([...back, ...forward].map((r) => r.text).join('')).not.toContain(
    '\uFFFD'
  );
});

it('빈 파일과 읽지 못하는 파일', async () => {
  expect(await rowsOf(new Uint8Array(), 'utf-8').from(0, 5)).toEqual([]);
  const broken = {
    size: 10,
    slice: () => ({ arrayBuffer: () => Promise.reject(new Error('x')) }),
  } as unknown as Blob;
  await expect(
    new TextRows(broken, 'utf-8', WIDTH, widthOf).from(0, 5)
  ).rejects.toThrow('x');
});
