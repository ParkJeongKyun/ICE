import type { DiskImage } from '@/contexts/DiskContext/DiskContext';
import type { ExportSource } from '@/hooks/useDiskExport';
import type {
  DiskQuery,
  DiskQueryResult,
  DiskQueryRow,
} from '@/types/worker/analysis.worker.types';
import { unsearchedPartitions } from '@/utils/diskImage';

/** 색인에서 한 번에 받아 오는 줄 수 */
export const QUERY_PAGE = 5000;

/** 이미지 안에서 조건에 맞는 파일 모두 (색인을 만들지 못했으면 null) */
export async function findAll(
  query: (
    key: string,
    q: DiskQuery,
    offset: number,
    length: number
  ) => Promise<DiskQueryResult | null>,
  { key, info }: Pick<DiskImage, 'key' | 'info'>,
  q: DiskQuery
): Promise<ExportSource | null> {
  const first = await query(key, q, 0, QUERY_PAGE);
  if (!first) return null;
  const { version } = first;
  async function* rows() {
    for (let at = 0, page: DiskQueryResult | null = first; ; ) {
      // 그사이 색인을 다시 만들었으면 줄의 번호가 달라져 다른 파일이 섞이거나 빠질 수 있음
      if (page?.version !== version) throw new Error('DISK_SCAN_FAILED');
      for (const row of page.rows) yield row;
      at += page.rows.length;
      if (at >= page.total || !page.rows.length) return;
      page = await query(key, q, at, QUERY_PAGE);
    }
  }
  // 읽지 못한 폴더는 어디인지 알 수 없으므로 이미지 전체 기준으로 알림
  const incomplete =
    first.unread > 0 ||
    !!first.cappedAt ||
    (q.kind === 'mismatch' && !!first.unchecked) ||
    (!q.under && !!info && unsearchedPartitions(info).length > 0);
  return {
    total: first.total,
    bytes: first.bytes,
    incomplete,
    rows: rows(),
  };
}

/**
 * 줄을 먼저 다 받아 둠: 오래 걸리는 일(내보내기, YARA)을 하는 동안 잠금을 풀거나 삭제된 폴더를 찾아
 * 색인을 다시 만들어도, 누른 그때의 목록으로 끝까지 함
 */
export async function ahead(
  source: ExportSource | null
): Promise<ExportSource | null> {
  if (!source) return null;
  const all: DiskQueryRow[] = [];
  for await (const row of source.rows) all.push(row);
  return {
    ...source,
    rows: (async function* () {
      // (yield*는 Next 15의 개발 모드가 잘못 바꿔 한 줄도 나오지 않음)
      for (const row of all) yield row;
    })(),
  };
}
