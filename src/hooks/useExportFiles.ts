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
import { ewfDetails } from '@/utils/diskImage';
import { findAll } from '@/utils/findAll';
import { CSV_BOM, csvLines } from '@/utils/report';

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
    async (q: DiskQuery) => (image ? findAll(query, image, q) : null),
    [image, query]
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
      const { unlocked, mixed } = unlockedText(info);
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
              ...(mixed ? [[t('exportCaution'), mixed]] : []),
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
