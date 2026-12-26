import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import { usePartitionName } from '@/contexts/DiskContext/DiskContext';
import type {
  DiskImageInfo,
  DiskQueryRow,
} from '@/types/worker/analysis.worker.types';
import {
  accessedDate,
  entryDate,
  entryState,
  entryTimes,
  mftNumber,
  TIME_KEYS,
  type TimeKey,
} from '@/utils/diskImage';
import type { CsvRow } from '@/utils/report';

/** 디스크 이미지 안의 항목을 표로 저장할 때의 열 (찾은 결과 CSV, 내보내기 목록이 같은 모양) */
export function useEntryTable() {
  const t = useTranslations('diskExplorer');
  const { config } = useConfig();
  const partitionName = usePartitionName();
  return useMemo(() => {
    /** 시각 하나 (시간대가 없으면 그렇다고 적음) */
    const time = (key: TimeKey, ms: number | undefined, local?: boolean) =>
      ms === undefined
        ? ''
        : (key === 'accessed' ? accessedDate : entryDate)(
            ms,
            config.ui,
            local
          ) + (local ? ` (${t('noTimeZone')})` : '');
    return {
      time,
      /** 항목 자체 */
      place: [t('name'), t('pathInImage'), t('partitionColumn'), t('size')],
      placeOf: (info: DiskImageInfo) => {
        const names = new Map(
          info.partitions.map((p) => [p.index, partitionName(p)])
        );
        return ({ partition, entry }: DiskQueryRow): CsvRow => [
          entry.name,
          entry.path,
          names.get(partition),
          entry.dir ? undefined : entry.size,
        ];
      },
      /** 상태와 시각 */
      details: [
        t('status'),
        t('content'),
        ...TIME_KEYS.map((k) => t(k)),
        t('mftId'),
        t('owner'),
        t('link'),
      ],
      detailsOf: ({ entry }: DiskQueryRow): CsvRow => {
        const times = new Map(entryTimes(entry).map((x) => [x.key, x.ms]));
        return [
          entryState(entry, t),
          entry.content,
          ...TIME_KEYS.map((k) => time(k, times.get(k), entry.local)),
          mftNumber(entry),
          entry.owner,
          entry.link,
        ];
      },
    };
  }, [t, config.ui, partitionName]);
}
