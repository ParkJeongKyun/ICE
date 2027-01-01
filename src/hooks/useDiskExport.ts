import { useCallback, useRef, useState } from 'react';
import type { WorkerManager } from '@/utils/WorkerManager';
import type { DiskImage } from '@/contexts/DiskContext/DiskContext';
import type { DiskQueryRow } from '@/types/worker/analysis.worker.types';
import {
  exportFiles,
  openSink,
  type ExportJob,
  type ExportSummary,
} from '@/utils/diskExport';
import { saveFile } from '@/utils/saveFile';

/** 내보내기 상태 (한 번에 하나) */
export interface DiskExport extends ExportSummary {
  imageKey: string;
  /**
   * preparing: 내보낼 파일을 모으는 중 (폴더를 골랐으면 이미지 전체를 훑음)
   * saving: 다 담고 저장하는 중 (여기부터는 취소할 수 없음), uncollected: 모으지 못함
   */
  status:
    | 'preparing'
    | 'running'
    | 'saving'
    | 'uncollected'
    | 'done'
    | 'cancelled'
    | 'failed'
    | 'tooLarge';
  total: number;
  totalBytes: number;
  /** 이미지에서 찾지 못한 것이 있어, 내보낸 것이 전부가 아닐 수 있음 */
  incomplete: boolean;
}

export const isExporting = (state: DiskExport | null) =>
  ['preparing', 'running', 'saving'].includes(state?.status ?? '');

/** 내보낼 파일들 (total에는 폴더도 셀 수 있음) */
export interface ExportSource {
  total: number;
  bytes: number;
  incomplete: boolean;
  rows: AsyncIterable<DiskQueryRow>;
}

export interface ExportRequest extends Pick<
  ExportJob,
  'describe' | 'documents'
> {
  imageKey: string;
  /** 파일들을 모음 (모으지 못했으면 null) */
  prepare: () => Promise<ExportSource | null>;
}

const NONE = {
  saved: 0,
  failed: 0,
  bytes: 0,
  total: 0,
  totalBytes: 0,
  incomplete: false,
};

/** 디스크 이미지 안의 여러 파일을 ZIP으로 내보내기 */
export function useDiskExport(
  imageOf: (key: string) => DiskImage | undefined,
  read: (image: DiskImage, row: DiskQueryRow) => Promise<File>,
  createHashManager: () => WorkerManager,
  nameOf: (key: string) => string
) {
  const [exporting, setExporting] = useState<DiskExport | null>(null);
  // 진행 중인 내보내기 (stop: 기다리던 일을 바로 그만두게 함, 저장하는 중이면 없음)
  const running = useRef<{ stop?: () => void } | null>(null);

  const cancelExport = useCallback(() => running.current?.stop?.(), []);

  const startExport = useCallback(
    async ({ imageKey, prepare, describe, documents }: ExportRequest) => {
      const image = imageOf(imageKey);
      if (!image?.info || running.current) return;
      const run: { stop?: () => void } = {};
      running.current = run;
      const show = (state: Partial<DiskExport>) =>
        setExporting((prev) => ({
          ...(prev ?? { ...NONE, status: 'preparing' }),
          ...state,
          imageKey,
        }));
      let sink: Awaited<ReturnType<typeof openSink>> = null;
      let hasher = null as WorkerManager | null;
      let stopped = false;
      // 이미지를 탐색기에서 빼도 그만둠
      const active = () => !stopped && !!imageOf(imageKey);
      const work = async (): Promise<Partial<DiskExport>> => {
        const source = await prepare();
        if (!active()) return { status: 'cancelled' };
        if (!source) return { status: 'uncollected' };
        const { total, bytes, incomplete, rows } = source;
        show({ status: 'running', total, totalBytes: bytes, incomplete });
        const hash = (hasher = createHashManager());
        let shown = 0;
        // 작은 파일이 수만 개여도 화면은 가끔만 다시 그림
        const update = (now: Partial<DiskExport>) => {
          if (!active() || performance.now() - shown < 100) return;
          shown = performance.now();
          show(now);
        };
        // 큰 파일 하나를 담는 동안에도 멈춘 것처럼 보이지 않게 (해시를 계산하며 읽은 만큼 더함)
        let stored = 0;
        hash.events.on('PROGRESS', (now) => {
          if (now) update({ bytes: stored + now.done });
        });
        const sum = await exportFiles({
          rows,
          read: (row) => read(imageOf(imageKey) ?? image, row),
          hash: async (file) => {
            const { data } = await hash.execute(
              'PROCESS_HASH',
              { file, hashTypes: ['md5', 'sha256', 'crc32'] },
              { quiet: true }
            );
            const { md5, sha256, crc32 } = data.hashes;
            return { md5: md5!, sha256: sha256!, crc32: crc32! };
          },
          write: sink!.write,
          active,
          describe,
          documents,
          onProgress: (now) => {
            stored = now.bytes;
            update(now);
          },
        });
        if (!sum || !active()) return { status: 'cancelled' };
        run.stop = undefined;
        show({ ...sum, status: 'saving' });
        await sink!.close();
        sink = null;
        return { ...sum, status: 'done' };
      };
      try {
        sink = await openSink(`${nameOf(imageKey)}-files.zip`, saveFile);
        if (!sink) return;
        show({ ...NONE, status: 'preparing' });
        const cancelled = new Promise<Partial<DiskExport>>((resolve) => {
          run.stop = () => {
            stopped = true;
            resolve({ status: 'cancelled' });
          };
        });
        const working = work();
        // 취소한 뒤 늦게 난 오류는 이미 버린 일의 것
        working.catch(() => undefined);
        show(await Promise.race([working, cancelled]));
      } catch (err) {
        show({
          status: !imageOf(imageKey)
            ? 'cancelled'
            : (err as Error).message === 'EXPORT_TOO_LARGE'
              ? 'tooLarge'
              : 'failed',
        });
      } finally {
        hasher?.terminate();
        // 끝내지 못한 ZIP은 남기지 않음
        await sink?.abort().catch(() => undefined);
        running.current = null;
      }
    },
    [createHashManager, imageOf, nameOf, read]
  );

  const dismissExport = useCallback(() => setExporting(null), []);

  return { exporting, startExport, cancelExport, dismissExport };
}
