/** 이미지 전체 색인: 이름 찾기, 정렬, 타임라인 (시각 묶기, 기간, 시간대 없는 시각) */
import { afterEach, describe, expect, it } from 'vitest';
import type {
  DiskEntry,
  DiskQuery,
} from '@/types/worker/analysis.worker.types';
import { DiskIndex, nameMatcher } from '@/utils/diskIndex';

const entry = (path: string, more: Partial<DiskEntry> = {}): DiskEntry => ({
  name: path.split('/').pop()!,
  path,
  dir: false,
  size: 1,
  ...more,
});
const search = (more: Partial<DiskQuery> = {}): DiskQuery => ({
  view: 'search',
  text: '',
  kind: 'all',
  timeZone: 'utc',
  ...more,
});
const timeline = (more: Partial<DiskQuery> = {}) =>
  search({ view: 'timeline', ...more });
const names = (index: DiskIndex, q: DiskQuery) =>
  index.query(q, 0, 100).rows.map((r) => r.entry.name);

describe('nameMatcher', () => {
  const hit = (text: string, path: string) => nameMatcher(text)(entry(path));

  it('들어 있는 글자로, 대소문자 무시', () => {
    expect(hit('MG_0', '/DCIM/img_01.jpg')).toBe(true);
    expect(hit('dcim', '/DCIM/img_01.jpg')).toBe(false);
    expect(hit('  ', '/a')).toBe(true);
  });

  it('*와 ?는 이름 전체의 모양', () => {
    expect(hit('*.jpg', '/a/b.JPG')).toBe(true);
    expect(hit('*.jpg', '/a/b.jpg.exe')).toBe(false);
    expect(hit('a?c', '/abc')).toBe(true);
    expect(hit('a?c', '/abbc')).toBe(false);
    // 정규식 글자는 그대로
    expect(hit('a.c*', '/abc')).toBe(false);
    expect(hit('(1)*', '/(1).txt')).toBe(true);
    expect(hit('a[b]\\*', '/a[b]\\x')).toBe(true);
  });

  it('*가 여럿이어도 금방 끝나고, 이모지도 ? 하나', () => {
    const start = performance.now();
    expect(hit('*a*a*a*a*a*a*b', `/${'a'.repeat(250)}`)).toBe(false);
    expect(performance.now() - start).toBeLessThan(200);
    expect(hit('*a*b*', '/xxaxxbxx')).toBe(true);
    expect(hit('**.txt', '/.txt')).toBe(true);
    expect(hit('a*', '/ba')).toBe(false);
    expect(hit('?.txt', '/😀.txt')).toBe(true);
  });

  it('/가 있으면 경로에서', () => {
    expect(hit('/users/', '/Users/kim/a.txt')).toBe(true);
    expect(hit('/users/*/a.txt', '/Users/kim/a.txt')).toBe(true);
  });

  it('자모가 풀린 한글 이름도 찾음', () => {
    expect(hit('한글', `/${'한글.txt'.normalize('NFD')}`)).toBe(true);
  });
});

describe('찾기', () => {
  const index = new DiskIndex();
  index.add(1, [
    entry('/b10', { dir: true, size: 0, modified: 5 }),
    entry('/b2', { size: 30, modified: -5 }),
    entry('/gone', { size: 20, deleted: true, encrypted: true }),
  ]);
  index.add(2, [entry('/a', { size: 10, modified: 7 })]);

  it('종류로 거르고 정렬 (모르는 시각은 맨 앞, 이름은 숫자 크기대로)', () => {
    expect(names(index, search())).toEqual(['b10', 'b2', 'gone', 'a']);
    expect(names(index, search({ sort: 'path', desc: true }))).toEqual([
      'a',
      'gone',
      'b2',
      'b10',
    ]);
    expect(names(index, search({ sort: 'name' }))).toEqual([
      'a',
      'b2',
      'b10',
      'gone',
    ]);
    expect(names(index, search({ sort: 'size' }))).toEqual([
      'b10',
      'a',
      'gone',
      'b2',
    ]);
    expect(names(index, search({ sort: 'modified' }))).toEqual([
      'gone',
      'b2',
      'b10',
      'a',
    ]);
    expect(names(index, search({ kind: 'folder' }))).toEqual(['b10']);
    expect(names(index, search({ kind: 'deleted' }))).toEqual(['gone']);
    expect(names(index, search({ kind: 'encrypted' }))).toEqual(['gone']);
    expect(index.query(search({ text: 'zzz' }), 0, 10).total).toBe(0);
  });

  it('한 폴더 안만 (하위 폴더까지, 이름이 비슷한 폴더와 다른 파티션은 뺌), 크기 합', () => {
    const tree = new DiskIndex();
    tree.add(1, [
      entry('/a', { dir: true, size: 99 }),
      entry('/a/x', { size: 3 }),
      entry('/a/b/y', { size: 4, mismatch: true }),
      entry('/ab/z', { size: 5 }),
    ]);
    tree.add(2, [entry('/a/other', { size: 6 })]);
    const inside = (path: string) =>
      tree.query(search({ under: { partition: 1, path } }), 0, 9);
    expect(inside('/a').rows.map((r) => r.entry.name)).toEqual(['x', 'y']);
    expect(inside('/a').bytes).toBe(7);
    expect(inside('/')).toMatchObject({ total: 4, bytes: 12 });
    expect(names(tree, search({ kind: 'mismatch' }))).toEqual(['y']);
  });

  it('나눠 받아도 이어짐', () => {
    const q = search({ sort: 'size', desc: true });
    const a = index.query(q, 0, 3);
    const b = index.query(q, 3, 3);
    expect(a.total).toBe(4);
    expect([...a.rows, ...b.rows].map((r) => r.entry.name)).toEqual([
      'b2',
      'gone',
      'a',
      'b10',
    ]);
    expect(b.rows[0].partition).toBe(1);
  });

  it('너무 많으면 담은 데까지만 담고 알림', () => {
    const small = new DiskIndex(2);
    small.add(1, [entry('/a'), entry('/b')]);
    expect(small.capped).toBe(false);
    small.add(1, [entry('/c')]);
    expect(small.capped).toBe(true);
    expect(small.size).toBe(2);
    small.unread = 3;
    expect(small.query(search(), 0, 1)).toMatchObject({
      total: 2,
      cappedAt: 2,
      unread: 3,
    });
  });
});

describe('타임라인', () => {
  const index = new DiskIndex();
  index.add(1, [
    entry('/x', {
      modified: 100,
      created: 300,
      changed: 100,
      accessed: 200,
      nameTimes: [300, 50, 0, 300],
    }),
    entry('/x:ads', { ads: true, modified: 100 }),
    entry('/none'),
    entry('/y', { modified: 200, deleted: true }),
  ]);
  const events = (more: Partial<DiskQuery> = {}) =>
    index
      .query(timeline(more), 0, 100)
      .rows.map((r) => [r.entry.name, r.event!.ms, r.event!.keys.join()]);

  it('시각순으로, 한 파일의 같은 시각은 한 줄로 (ADS는 파일과 같으므로 뺌)', () => {
    expect(events()).toEqual([
      ['x', 100, 'modified,changed'],
      ['x', 200, 'accessed'],
      ['y', 200, 'modified'],
      ['x', 300, 'created'],
    ]);
    expect(events({ desc: true })[0]).toEqual(['x', 300, 'created']);
  });

  it('$FILE_NAME 시각은 골랐을 때만 (0은 모르는 시각)', () => {
    expect(events({ nameTimes: true })).toEqual([
      ['x', 50, 'nameModified'],
      ['x', 100, 'modified,changed'],
      ['x', 200, 'accessed'],
      ['y', 200, 'modified'],
      ['x', 300, 'created,nameCreated,nameAccessed'],
    ]);
  });

  it('기간(끝은 빼고)과 조건을 함께', () => {
    expect(events({ from: 200, to: 300 }).map((e) => e[0])).toEqual(['x', 'y']);
    expect(events({ from: 200, kind: 'deleted' })).toEqual([
      ['y', 200, 'modified'],
    ]);
    expect(events({ from: 400 })).toEqual([]);
    expect(events({ from: 300, to: 100 })).toEqual([]);
  });

  it('줄이 없는 파일 수를 알림 (시각이 없는 파일, ADS)', () => {
    expect(index.query(timeline(), 0, 1).omitted).toBe(2);
    expect(index.query(timeline({ text: 'x' }), 0, 1).omitted).toBe(1);
    expect(index.query(search(), 0, 1).omitted).toBe(0);
  });

  it('날짜만 아는 접근 시각은 따로 한 줄, 그날이 기간과 겹치면 넣음', () => {
    const day = Date.UTC(2024, 4, 1);
    const hour = 3_600_000;
    const fat = new DiskIndex();
    fat.add(1, [
      entry('/a', { modified: day, accessed: day, local: true }),
      entry('/b', { modified: day + hour, local: true }),
    ]);
    const found = (more: Partial<DiskQuery>) =>
      fat
        .query(timeline(more), 0, 9)
        .rows.map((r) => `${r.entry.name} ${r.event!.keys}`);
    expect(found({})).toEqual(['a modified', 'a accessed', 'b modified']);
    expect(found({ from: day + 9 * hour })).toEqual(['a accessed']);
    expect(found({ from: day + 24 * hour })).toEqual([]);
    expect(found({ to: day })).toEqual([]);
  });

  describe('시간대 없는 시각', () => {
    const before = process.env.TZ;
    afterEach(() => {
      process.env.TZ = before;
    });
    it('서머타임으로 없어진 시각이 다른 시각과 묶이지 않음', () => {
      process.env.TZ = 'America/New_York';
      const at = (h: number) => Date.UTC(2024, 2, 10, h, 30);
      const dst = new DiskIndex();
      dst.add(1, [
        entry('/f', { created: at(2), modified: at(3), local: true }),
      ]);
      const { rows } = dst.query(timeline({ timeZone: 'local' }), 0, 9);
      expect(rows.map((r) => r.event!.ms).sort()).toEqual([at(2), at(3)]);
    });

    it('화면의 시간대로 보고 늘어놓되 값은 적힌 그대로', () => {
      process.env.TZ = 'Asia/Seoul';
      const mixed = new DiskIndex();
      const at = (h: number) => Date.UTC(2024, 4, 1, h);
      mixed.add(1, [
        entry('/ntfs', { modified: at(3) }), // 서울 12시
        entry('/fat', { modified: at(10), local: true }), // 적힌 시각 10시
      ]);
      const seoul = mixed.query(timeline({ timeZone: 'local' }), 0, 9);
      expect(seoul.rows.map((r) => r.entry.name)).toEqual(['fat', 'ntfs']);
      expect(seoul.rows[0].event!.ms).toBe(at(10));
      expect(seoul.local).toBe(true);
      const utc = mixed.query(timeline({ timeZone: 'utc' }), 0, 9);
      expect(utc.rows.map((r) => r.entry.name)).toEqual(['ntfs', 'fat']);
    });
  });
});
