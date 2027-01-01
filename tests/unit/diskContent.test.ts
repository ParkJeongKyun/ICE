import { describe, expect, it } from 'vitest';
import type {
  DiskEntry,
  DiskHardFile,
  DiskOwner,
} from '@/types/worker/analysis.worker.types';
import { textPatterns } from '@/utils/byteSearch';
import { bestOwner, FileFinder, readAround } from '@/utils/diskContent';

const entry = (size: number, more: Partial<DiskEntry> = {}) =>
  ({ name: 'a', path: '/a', dir: false, size, ...more }) as DiskEntry;
const hard = (size: number, more: Partial<DiskHardFile> = {}) => ({
  partition: 1,
  entry: entry(size),
  size,
  ...more,
});
const bytes = (text: string) => new TextEncoder().encode(text);

describe('압축되거나 조각난 파일', () => {
  const search = (text: string, joints?: number[], word = 'word') => {
    const content = bytes(text);
    const finder = new FileFinder(textPatterns(word, true), 7);
    finder.add([hard(content.length, { joints })]);
    const out: number[] = [];
    while (finder.waiting)
      for (const m of finder.run(1000, (_, at, n) => content.slice(at, at + n)))
        out.push(m.match.index);
    return out;
  };

  it('압축된 파일은 모두, 조각난 파일은 경계에 걸친 것만', () => {
    const text = 'word..WORD....word';
    expect(search(text)).toEqual([0, 6, 14]);
    expect(search(text, [8])).toEqual([6]);
    // 경계에서 시작하거나 끝나는 것은 걸친 것이 아님 (디스크에서 이미 찾음)
    expect(search(text, [6])).toEqual([]);
    expect(search(text, [10])).toEqual([]);
    // 경계 여럿에 걸쳐도 한 번만
    expect(search(text, [7, 8, 9])).toEqual([6]);
  });

  it('파일이 아주 많아도 담음', () => {
    const finder = new FileFinder(textPatterns('word', true));
    finder.add(Array.from({ length: 300_000 }, () => hard(4)));
    expect(finder.run(1000, () => bytes('word'), 1)).toHaveLength(1);
    expect(finder.waiting).toBe(true);
  });

  it('읽지 못한 파일은 세고 다음 파일로', () => {
    const finder = new FileFinder(textPatterns('word', true));
    finder.add([
      hard(4),
      hard(4, { entry: entry(4, { path: '/b' }) }),
      hard(4, { entry: entry(4, { path: '/c', overwritten: true }) }),
    ]);
    const found = finder.run(1000, (f) =>
      f.entry.path === '/a' ? undefined : bytes('word')
    );
    expect(found.map((f) => f.entry.path)).toEqual(['/b', '/c']);
    expect([finder.unread, finder.waiting]).toEqual([1, false]);
  });

  it('무작위 조각에서 하나씩 견준 결과와 같음, 가까운 자리는 한 번에 읽음', () => {
    let seed = 7;
    const random = (n: number) =>
      (seed = (seed * 1103515245 + 12345) % 2147483648) % n;
    for (let round = 0; round < 200; round++) {
      const text = Array.from({ length: 300 }, () => 'ab'[random(2)]).join('');
      const joints = [...new Set(Array.from({ length: 20 }, () => random(300)))]
        .filter(Boolean)
        .sort((a, b) => a - b);
      const word = text.slice(5, 7 + random(6));
      const expected = [...text].flatMap((_, i) =>
        text.startsWith(word, i) &&
        joints.some((j) => i < j && j < i + word.length)
          ? [i]
          : []
      );
      expect(search(text, joints, word)).toEqual(expected);
    }
    // 조각이 많은 파일: 자리마다 읽지 않고, 시간을 넘기면 멈췄다가 이어서
    const joints = Array.from({ length: 5000 }, (_, i) => (i + 1) * 4096);
    const finder = new FileFinder(textPatterns('word', true));
    finder.add([hard(5001 * 4096, { joints })]);
    let reads = 0;
    let turns = 0;
    while (finder.waiting && turns < 100) {
      turns++;
      finder.run(1, (_, _at, n) => {
        reads++;
        return new Uint8Array(n);
      });
    }
    expect([finder.waiting, reads < 30]).toEqual([false, true]);
  });

  it('한 곳을 읽지 못해도 나머지 자리는 보고, 파일은 한 번만 셈', () => {
    const content = bytes(
      '.'.repeat(100) + 'word' + '.'.repeat(100) + 'word..'
    );
    const finder = new FileFinder(textPatterns('word', true));
    finder.add([hard(content.length, { joints: [30, 102, 206] })]);
    const found = finder.run(1000, (_, at, n) =>
      at < 40 && at + n > 25 ? undefined : content.slice(at, at + n)
    );
    expect(found.map((f) => f.match.index)).toEqual([100, 204]);
    expect([finder.unread, finder.waiting]).toEqual([1, false]);
  });

  it('너무 많으면 멈추고 알림', () => {
    const content = bytes('word'.repeat(1500));
    const finder = new FileFinder(textPatterns('word', true));
    finder.add([hard(content.length)]);
    const found = finder.run(10_000, (_, at, n) => content.slice(at, at + n));
    expect([found.length, finder.capped, finder.waiting]).toEqual([
      1000,
      true,
      false,
    ]);
    const exact = new FileFinder(textPatterns('word', true));
    exact.add([hard(4000)]);
    exact.run(10_000, (_, at, n) => content.slice(at, Math.min(4000, at + n)));
    expect(exact.capped).toBe(false);
  });
});

it('손상된 곳은 어디인지 알아내고, 겹쳐 읽어도 한 번만 셈', () => {
  const K = 32 * 1024;
  // 디스크의 셋째 조각이 손상됨
  const disk = readAround((offset, target) => {
    const damaged = offset < 3 * K && offset + target.length > 2 * K;
    target.fill(1);
    return { read: target.length, damaged };
  });
  expect(disk.read(100, 5 * K)).toHaveLength(5 * K);
  disk.read(2 * K + 10, K);
  expect(disk.damagedIn(0, 10 * K)).toBe(K);
  expect(disk.damagedIn(0, 2 * K + 100)).toBe(100);
  expect(disk.pastDamage(2 * K - 2, 2)).toBeUndefined();
  expect(disk.pastDamage(2 * K - 2, 3)).toBe(3 * K);
  expect(disk.pastDamage(3 * K, 3)).toBeUndefined();
});

it('주인이 여럿이면 지금 파일의 내용을 먼저, 지워진 파일은 나중에', () => {
  const owner = (path: string, rank: number): DiskOwner => ({
    hit: 0,
    rank,
    partition: 1,
    offset: 0,
    entry: entry(1, { path }),
  });
  const old = owner('/old', 10);
  const slack = owner('/slack', 2);
  const live = owner('/live', 0);
  expect(bestOwner([old, slack, live])?.entry.path).toBe('/live');
  expect(bestOwner([old, slack])?.entry.path).toBe('/slack');
  expect(bestOwner([old])?.entry.path).toBe('/old');
  expect(bestOwner([])).toBeUndefined();
});
