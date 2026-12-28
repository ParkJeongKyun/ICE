import { useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { useDisk, useUnlockedText } from '@/contexts/DiskContext/DiskContext';
import type { ExportSource } from '@/hooks/useDiskExport';
import { useEntryTable } from '@/hooks/useEntryTable';
import type {
  DiskQuery,
  DiskQueryRow,
} from '@/types/worker/analysis.worker.types';
import { getBytes, MAX_DATE } from '@/utils/formatters';
import { ewfDetails, unsearchedPartitions } from '@/utils/diskImage';
import { CSV_BOM, csvLines } from '@/utils/report';

/** 색인에서 한 번에 받아 오는 줄 수 */
export const QUERY_PAGE = 5000;

/** 고른 폴더 안의 모든 파일을 찾는 조건 */
const inside = ({ partition, entry }: DiskQueryRow): DiskQuery => ({
  view: 'search',
  text: '',
  kind: 'file',
  sort: 'path',
  timeZone: 'utc',
  under: { partition, path: entry.path },
});

/**
 * 디스크 이미지 안의 파일들을 MD5·SHA-256 목록과 함께 ZIP으로 내보냄
 * (비동기 생성기에서 yield*는 쓰지 않음: Next 15의 개발 모드가 잘못 바꿔 줄을 하나도 받지 못함)
 */
export function useExportFiles(imageKey?: string) {
  const t = useTranslations('diskExplorer');
  const { images, query, startExport } = useDisk();
  const table = useEntryTable();
  const unlockedText = useUnlockedText();
  const image = images.find((i) => i.key === imageKey);

  /** 조건에 맞는 줄 모두 */
  const found = useCallback(
    async (q: DiskQuery): Promise<ExportSource | null> => {
      const first = await query(imageKey!, q, 0, QUERY_PAGE);
      if (!first) return null;
      const { version } = first;
      async function* rows() {
        for (let at = 0, page = first; ; ) {
          // 그사이 색인을 다시 만들었으면 줄의 번호가 달라져 다른 파일이 섞이거나 빠질 수 있음
          if (page?.version !== version) throw new Error('DISK_SCAN_FAILED');
          for (const row of page.rows) yield row;
          at += page.rows.length;
          if (at >= page.total || !page.rows.length) return;
          page = await query(imageKey!, q, at, QUERY_PAGE);
        }
      }
      // 읽지 못한 폴더는 어디인지 알 수 없으므로 이미지 전체 기준으로 알림
      const incomplete =
        first.unread > 0 ||
        !!first.cappedAt ||
        (q.kind === 'mismatch' && !!first.unchecked) ||
        (!q.under &&
          !!image?.info &&
          unsearchedPartitions(image.info).length > 0);
      return {
        total: first.total,
        bytes: first.bytes,
        incomplete,
        rows: rows(),
      };
    },
    [image?.info, imageKey, query]
  );

  /** 고른 줄들 (폴더는 그 안의 모든 파일로) */
  const picked = useCallback(
    async (
      chosen: DiskQueryRow[],
      /** 고른 목록 자체에 빠진 것이 있을 수 있음 */
      partial = false
    ): Promise<ExportSource | null> => {
      const files = chosen.filter((r) => !r.entry.dir);
      const sources: ExportSource[] = [
        {
          total: files.length,
          bytes: files.reduce(
            (n, r) => n + (r.entry.hole ? 0 : r.entry.size),
            0
          ),
          incomplete: partial,
          rows: (async function* () {
            for (const row of files) yield row;
          })(),
        },
      ];
      for (const folder of chosen.filter((r) => r.entry.dir)) {
        const source = await found(inside(folder));
        if (!source) return null;
        sources.push(source);
      }
      return {
        total: sources.reduce((n, s) => n + s.total, 0),
        bytes: sources.reduce((n, s) => n + s.bytes, 0),
        incomplete: sources.some((s) => s.incomplete),
        rows: (async function* () {
          for (const s of sources) for await (const row of s.rows) yield row;
        })(),
      };
    },
    [found]
  );

  const start = useCallback(
    (prepare: () => Promise<ExportSource | null>) => {
      if (!image?.info) return;
      const { info, file } = image;
      const placeOf = table.placeOf(info);
      const unlocked = unlockedText(info);
      let incomplete = false;
      return startExport({
        imageKey: image.key,
        prepare: async () => {
          const source = await prepare();
          incomplete = !!source?.incomplete;
          return source;
        },
        describe: ({ row, name, md5, sha256, problem }) =>
          csvLines([
            [
              ...placeOf(row),
              problem ? t(problem) : t('exportSaved'),
              name,
              md5,
              sha256,
              ...table.detailsOf(row),
            ],
          ]),
        documents: (lines, sum) => [
          {
            name: 'manifest.csv',
            parts: [
              CSV_BOM,
              csvLines([
                [
                  ...table.place,
                  t('exportResult'),
                  t('exportName'),
                  'MD5',
                  'SHA-256',
                  ...table.details,
                ],
              ]),
              ...lines,
            ],
          },
          {
            name: 'export-info.txt',
            parts: [
              ['ICE', process.env.NEXT_PUBLIC_APP_VERSION],
              [t('time'), new Date().toISOString()],
              [t('searchImage'), file.name],
              [t('size'), getBytes(info.size)],
              ...ewfDetails(info.info).map(({ key, value }) => [
                t(key),
                typeof value === 'number' && Math.abs(value) <= MAX_DATE
                  ? new Date(value).toISOString()
                  : value,
              ]),
              ...(unlocked ? [[t('unlocked'), unlocked]] : []),
              [t('exportSaved'), `${sum.saved} (${getBytes(sum.bytes)})`],
              [t('exportFailed'), sum.failed],
              ...(incomplete
                ? [[t('exportCaution'), t('exportIncomplete')]]
                : []),
              // 화면에 보인 경고도 증거와 함께 남김
              ...(info.notes ?? []).map((note) => [
                t('exportCaution'),
                t(`partitionNotes.${note}`),
              ]),
              ...info.partitions.flatMap((p) =>
                p.also
                  ? [[t('exportCaution'), t('alsoFs', { name: p.also })]]
                  : []
              ),
            ]
              // 이미지에 적힌 값의 줄바꿈으로 가짜 줄이 생기지 않게
              .map(([k, v]) => `${k}: ${String(v).replace(/\s+/g, ' ')}\r\n`),
          },
        ],
      });
    },
    [image, startExport, t, table, unlockedText]
  );

  return { start, found, picked };
}
