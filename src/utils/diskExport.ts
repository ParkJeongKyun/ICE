import type { DiskQueryRow } from '@/types/worker/analysis.worker.types';
import { isInMemory } from '@/utils/diskImage';
import { zipNames, ZipWriter } from '@/utils/zip';

/** 내보내지 못한 이유 (번역 키) */
export type ExportProblem =
  | 'exportTooLarge'
  | 'exportUnreadable'
  | 'exportTruncated'
  | 'exportElsewhere'
  | 'exportEncrypted'
  | 'exportMethod'
  | 'exportEmpty';

/** 내보낸 (또는 내보내지 못한) 파일 하나 */
export interface ExportItem {
  row: DiskQueryRow;
  /** ZIP 안의 이름 (내보내지 못했으면 없음) */
  name?: string;
  md5?: string;
  sha256?: string;
  problem?: ExportProblem;
}

export interface ExportSummary {
  saved: number;
  failed: number;
  bytes: number;
}

export interface ExportJob {
  rows: AsyncIterable<DiskQueryRow>;
  read: (row: DiskQueryRow) => Promise<File>;
  /** crc32까지 한 번에 */
  hash: (file: File) => Promise<{ md5: string; sha256: string; crc32: string }>;
  write: (part: Blob | Uint8Array) => Promise<void>;
  onProgress: (sum: ExportSummary) => void;
  /** 거짓이면 그만둠 */
  active: () => boolean;
  /** 목록 파일의 한 줄 */
  describe: (item: ExportItem) => string;
  /** 다 담은 뒤 함께 넣는 글 파일들 (lines: describe가 만든 줄들) */
  documents: (
    lines: string[],
    sum: ExportSummary
  ) => { name: string; parts: string[] }[];
}

/**
 * 파일들을 ZIP 하나로: 파일마다 MD5·SHA-256을 계산해 목록과 함께 담음
 * 읽지 못한 파일은 건너뛰되 목록에 이유를 남김 (모두 담긴 것처럼 보이지 않게)
 * 쓰다가 실패하면 예외 (ZIP이 망가졌으므로 버려야 함), 그만두면 null
 */
export async function exportFiles(
  job: ExportJob
): Promise<ExportSummary | null> {
  const zip = new ZipWriter(job.write);
  const nameOf = zipNames();
  const lines: string[] = [];
  const sums: string[] = [];
  const seen = new Set<string>();
  const sum: ExportSummary = { saved: 0, failed: 0, bytes: 0 };
  // 맨 위의 목록 파일 이름은 비워 둠 (파일은 모두 partition-N 폴더 안이라 겹치지 않음)
  for await (const row of job.rows) {
    if (!job.active()) return null;
    const { entry, partition } = row;
    const place = `${partition}|${entry.path}`;
    if (entry.dir || seen.has(place)) continue;
    seen.add(place);

    const item: ExportItem = { row };
    let file: File | undefined;
    let crc = '';
    // 볼륨 크기만 한 빈 스트림 (배드 클러스터 목록)
    if (entry.hole) item.problem = 'exportEmpty';
    else {
      try {
        file = await job.read(row);
        if (file.size !== entry.size) throw new Error('size differs');
        // 읽는 동안 취소했으면 해시를 시작하지 않음
        if (!job.active()) return null;
        const { crc32, ...hashes } = await job.hash(file);
        Object.assign(item, hashes);
        crc = crc32;
      } catch (err) {
        const code = (err as Error).message;
        // 해시 워커 자체의 문제(불러오지 못함, 그만둠)는 이 파일을 읽지 못한 것이 아님
        if (
          file &&
          !['HASH_ERROR', 'HASH_TIMEOUT', 'size differs'].includes(code)
        )
          throw err;
        file = undefined;
        item.problem =
          {
            DISK_FILE_TOO_LARGE: 'exportTooLarge' as const,
            DISK_FILE_TRUNCATED: 'exportTruncated' as const,
            DISK_FILE_ELSEWHERE: 'exportElsewhere' as const,
            ZIP_ENCRYPTED: 'exportEncrypted' as const,
            ZIP_METHOD: 'exportMethod' as const,
          }[code] ?? 'exportUnreadable';
      }
    }
    if (!job.active()) return null;
    if (file) {
      item.name = nameOf(`partition-${partition}/${entry.path}`);
      await zip.add(item.name, file, parseInt(crc, 16), {
        ms: entry.modified,
        local: entry.local,
      });
      sums.push(`${item.sha256}  ${item.name}\n`);
      sum.saved++;
      sum.bytes += file.size;
    } else if (!entry.hole) sum.failed++; // 모든 NTFS에 있어, 세면 늘 빠진 것이 있다고 나옴
    lines.push(job.describe(item));
    job.onProgress({ ...sum });
  }
  if (!job.active()) return null;
  const now = Date.now();
  const documents = [
    ...job.documents(lines, sum),
    // sha256sum -c 로 확인할 수 있는 모양
    { name: 'SHA256SUMS', parts: sums },
  ];
  for (const { name, parts } of documents) {
    const file = new File(parts, name);
    const { crc32 } = await job.hash(file);
    await zip.add(name, file, parseInt(crc32, 16), { ms: now });
  }
  await zip.finish();
  return sum;
}

/** ZIP을 쓰는 곳 */
export interface ExportSink {
  write: (part: Blob | Uint8Array) => Promise<void>;
  /** 다 쓰고 저장 */
  close: () => Promise<void>;
  /** 버림 */
  abort: () => Promise<void>;
}

type SavePicker = (options: {
  suggestedName: string;
  types: { description: string; accept: Record<string, string[]> }[];
}) => Promise<FileSystemFileHandle>;

/** 디스크에 바로 쓸 수 없는 브라우저에서 메모리에 모아 둘 수 있는 크기 */
export const MEMORY_LIMIT = 2 * 1024 * 1024 * 1024;

/**
 * 저장할 곳을 고름 (단추를 누른 바로 그때 불러야 함), 고르지 않으면 null
 * 크롬·엣지는 고른 파일에 바로 흘려 쓰고, 다른 브라우저는 모아 두었다가 내려받음
 * (날 이미지의 파일은 위치만 가리키므로 메모리를 쓰지 않음)
 */
export async function openSink(
  name: string,
  save: (blob: Blob, name: string) => void
): Promise<ExportSink | null> {
  const pick = (window as unknown as { showSaveFilePicker?: SavePicker })
    .showSaveFilePicker;
  if (pick) {
    try {
      const handle = await pick.call(window, {
        suggestedName: name,
        types: [
          { description: 'ZIP', accept: { 'application/zip': ['.zip'] } },
        ],
      });
      const stream = await handle.createWritable();
      return {
        write: (part) => stream.write(part as FileSystemWriteChunkType),
        close: () => stream.close(),
        abort: () => stream.abort(),
      };
    } catch (err) {
      if ((err as Error).name === 'AbortError') return null;
      // 막아 둔 환경이면 내려받기로
    }
  }
  const parts: BlobPart[] = [];
  let held = 0;
  return {
    write: async (part) => {
      if (part instanceof Blob) held += isInMemory(part) ? part.size : 0;
      if (held > MEMORY_LIMIT) throw new Error('EXPORT_TOO_LARGE');
      parts.push(part as BlobPart);
    },
    close: async () => save(new Blob(parts, { type: 'application/zip' }), name),
    abort: async () => void (parts.length = 0),
  };
}
