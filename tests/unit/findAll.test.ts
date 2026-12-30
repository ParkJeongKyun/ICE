/** 조건에 맞는 파일을 끝까지 받기: 빠지거나 섞이지 않음 */
import { expect, it } from 'vitest';
import type {
  DiskQuery,
  DiskQueryResult,
  DiskQueryRow,
} from '@/types/worker/analysis.worker.types';
import { ahead, findAll, QUERY_PAGE } from '@/utils/findAll';

const row = (i: number, ms?: number) =>
  ({
    partition: 0,
    entry: { name: `${i}`, path: `/${i}`, dir: false, size: 1 },
    ...(ms !== undefined && { event: { ms } }),
  }) as unknown as DiskQueryRow;

async function collect(before: DiskQueryRow[], after = before) {
  let asked = 0;
  const source = await findAll(
    async (_key, _query, offset, length) => {
      const all = asked++ ? after : before;
      return {
        version: all === before ? 1 : 2,
        total: all.length,
        rows: all.slice(offset, offset + length),
        bytes: 0,
        unread: 0,
      } as unknown as DiskQueryResult;
    },
    { key: 'k', info: null } as never,
    { kind: 'all' } as unknown as DiskQuery
  );
  const out: string[] = [];
  for await (const r of source!.rows)
    out.push(`${r.entry.path}|${r.event?.ms ?? ''}`);
  return out;
}

const many = (n: number) => Array.from({ length: n }, (_, i) => row(i));

it('여러 쪽이어도 차례대로 모두 (타임라인은 한 파일의 여러 시각도)', async () => {
  const rows = many(QUERY_PAGE * 2 + 10);
  expect(await collect(rows)).toEqual(rows.map((r) => `${r.entry.path}|`));
  const times = Array.from({ length: QUERY_PAGE + 10 }, (_, i) =>
    row(i % 10, i)
  );
  expect(await collect(times)).toHaveLength(times.length);
});

it('받는 사이에 색인을 다시 만들었으면 섞지 않고 실패로', async () => {
  const rows = many(QUERY_PAGE + 10);
  await expect(collect(rows, [...rows].reverse())).rejects.toThrow(
    'DISK_SCAN_FAILED'
  );
});

it('먼저 다 받아 두면, 그 뒤에 색인을 다시 만들어도 누른 그때의 목록', async () => {
  const rows = many(QUERY_PAGE + 10);
  let version = 1;
  const query = async (_k: string, _q: unknown, at: number, length: number) =>
    ({
      version,
      total: rows.length,
      rows: rows.slice(at, at + length),
      bytes: 0,
      unread: 0,
    }) as unknown as DiskQueryResult;
  const image = { key: 'k', info: null } as never;
  const kept = await ahead(await findAll(query, image, {} as DiskQuery));
  const lazy = await findAll(query, image, {} as DiskQuery);
  version = 2;
  const read = async (from: typeof lazy) => {
    let n = 0;
    for await (const _ of from!.rows) n++;
    return n;
  };
  expect(await read(kept)).toBe(rows.length);
  await expect(read(lazy)).rejects.toThrow('DISK_SCAN_FAILED');
  expect(await ahead(null)).toBeNull();
});
