/** ZIP 하나: 목록을 폴더로 나누고, 안의 파일을 풂 (읽는 것은 zip.js가 함) */
import { createCRC32, type IHasher } from 'hash-wasm';
import type { FileEntry } from '@zip.js/zip.js/lib/zip-core.js';
import type {
  DiskEntry,
  DiskFileExtents,
  DiskImageInfo,
  DiskNote,
} from '@/types/worker/analysis.worker.types';
import { DISK_OPEN_LIMIT } from '@/utils/diskImage';
import { CONTENT_HEAD, detectContent, mismatched } from '../disk/content';
import { childPath, uniqueNames } from '../disk/paths';
import { decodeName, guessEncoding } from './names';
import { findUnlisted, onlyZip64End } from './unlisted';

/** 화면에 알릴 이유 (errorCode) */
export class ZipProblem extends Error {}

/** 드라이브가 빠지는 등 ZIP 파일 자체를 읽지 못함 (손상된 것과 구별) */
export const unreadable = (error: unknown) =>
  ['NotReadableError', 'NotFoundError'].includes((error as Error)?.name);

/** ZIP을 처음 열 때 받음 (async: 워커에서는 받지 못하면 바로 예외가 나므로) */
const load = async () => import('@zip.js/zip.js/lib/zip-core.js');
type Zip = Awaited<ReturnType<typeof load>>;

/** 빈 내용을 압축한 것일 수 있는 크기 */
const TINY = 16;
/** 풀 수 있는 방식: 그대로, Deflate, Deflate64 */
const METHODS = [0, 8, 9];
/**
 * 폴더로 나누는 한도: 경로는 폴더마다 처음부터 다시 담기므로,
 * 폴더가 수만 겹인 작은 ZIP 하나로 메모리가 모자라지 않게
 */
const MAX_DEPTH = 128;
const MAX_PATH = 4096;
const MAX_FOLDERS = 200_000;
/** ZIP 뒤에 붙어 있어도 되는 다른 데이터의 크기 */
const MAX_AFTER = 64 * 1024 * 1024;
/** 푼 내용을 이만큼 모아 Blob으로 (메모리에 모두 들고 있지 않게) */
const PIECE = 16 * 1024 * 1024;

interface Node extends DiskEntry {
  source?: FileEntry;
}

/** 한 번에 읽어 두는 크기와 개수 */
const BLOCK = 512 * 1024;
const BLOCKS = 8;
/**
 * 파일을 큰 토막으로 읽어 두고 나눠 줌
 * (작은 파일 수만 개를 풀 때 머리와 내용을 하나씩 읽으면, 읽는 시간이 푸는 시간의 몇십 배)
 */
function blockReader(zip: Zip, file: File) {
  const blocks = new Map<number, Promise<Uint8Array>>();
  const slice = async (from: number, to: number) =>
    new Uint8Array(await file.slice(from, to).arrayBuffer());
  const block = (index: number) => {
    let found = blocks.get(index);
    if (found) blocks.delete(index);
    else {
      found = slice(index * BLOCK, (index + 1) * BLOCK);
      // 드라이브를 다시 연결하면 읽히도록 실패는 남기지 않음
      found.catch(() => blocks.delete(index));
    }
    // 마지막에 쓴 것이 뒤로
    blocks.set(index, found);
    if (blocks.size > BLOCKS) blocks.delete(blocks.keys().next().value!);
    return found;
  };
  class BlockReader extends zip.Reader<File> {
    constructor() {
      super(file);
      this.size = file.size;
    }
    async readUint8Array(offset: number, length: number) {
      const end = Math.min(offset + length, file.size);
      if (offset >= end) return new Uint8Array();
      if (end - offset >= BLOCK) return slice(offset, end);
      const first = Math.floor(offset / BLOCK);
      const last = Math.floor((end - 1) / BLOCK);
      const at = offset - first * BLOCK;
      const head = await block(first);
      // 받은 쪽이 고쳐 쓰거나 넘겨도 되게 복사해 줌
      if (last === first) return head.slice(at, at + end - offset);
      const out = new Uint8Array(end - offset);
      out.set(head.subarray(at));
      const rest = await block(last);
      out.set(rest.subarray(0, end - last * BLOCK), head.length - at);
      return out;
    }
  }
  return new BlockReader();
}

/** 푼 내용 */
interface Content {
  blob: () => Blob;
  /** 작은 파일이면 바로 쓸 수 있게 */
  bytes?: Uint8Array<ArrayBuffer>;
  /** 압축하지 않은 파일: ZIP 파일 안의 자리 */
  at?: number;
  suspect?: DiskEntry['suspect'];
}

function joined(parts: Uint8Array<ArrayBuffer>[], length: number) {
  if (parts.length === 1) return parts[0];
  const out = new Uint8Array(length);
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

export class ZipArchive {
  private folders = new Map<string, Node[]>([['/', []]]);
  private nodes = new Map<string, Node>();
  private dirs = new Map<string, Node>();
  /** 압축된 바이트는 있지만 풀면 비어 있는 것 */
  private empties = new WeakSet<FileEntry>();
  private reading = new WeakMap<FileEntry, Promise<unknown>>();
  /** 마지막으로 푼 파일 (조각씩 읽거나 이어서 찾을 때 다시 풀지 않게) */
  private last?: { path: string; content: Promise<Content> };

  private constructor(
    private zip: Zip,
    private crc: IHasher,
    /** 푸는 동안 이따금 부름 (오래 걸려도 멈춘 것으로 보지 않게) */
    private working: () => void,
    readonly file: File,
    private notes: DiskNote[]
  ) {}

  static async open(
    file: File,
    working: () => void = () => undefined
  ): Promise<ZipArchive> {
    // 인터넷이 끊겼거나, 배포 뒤 오래 열려 있던 페이지라 파일 이름이 바뀜 (파일이 손상된 것이 아님)
    const zip = await load().catch(() => {
      throw new ZipProblem('ZIP_READER_FAILED');
    });
    zip.configure({ useWebWorkers: false, useCompressionStream: false });
    const reader = new zip.ZipReader(blockReader(zip, file), {
      strictness: 'tolerant',
      // 끝에서 이만큼까지만 목록을 찾음 (받다 만 큰 ZIP을 통째로 메모리에 읽지 않게)
      maxAppendedDataSize: MAX_AFTER,
    });
    let entries: Awaited<ReturnType<typeof reader.getEntries>>;
    let guessed: ReturnType<typeof guessEncoding> = null;
    try {
      entries = await reader.getEntries();
      guessed = guessEncoding(
        entries
          // UTF-8이라고 적혔거나, 유니코드 이름이 따로 있는 것은 짐작할 것이 없음
          .filter(
            (e) =>
              !e.bitFlag?.languageEncodingFlag &&
              !e.extraFieldUnicodePath?.valid
          )
          .map((e) => e.rawFilename)
      );
      if (guessed && guessed !== 'CP437')
        entries = await reader.getEntries({
          decodeText: (bytes, _encoding, type) =>
            type === 'filename' ? decodeName(bytes, guessed) : undefined,
        });
    } catch (error) {
      console.warn('[Worker] ZIP list failed:', error);
      throw unreadable(error) ? error : new ZipProblem('ZIP_OPEN_FAILED');
    }

    const warned = new Set(reader.warnings?.map((w) => w.reason));
    const notes: DiskNote[] = [];
    const spans = entries.map((e) => ({
      offset: e.offset,
      length:
        30 +
        e.rawFilename.length +
        e.compressedSize +
        // 내용 뒤에 적은 크기와 CRC (가장 짧은 것이 12바이트)
        (e.bitFlag?.dataDescriptor ? 12 : 0),
    }));
    const { directoryOffset = file.size, directoryLength = 0 } = reader;
    const unlisted = await findUnlisted(file, spans, directoryOffset);
    if (
      unlisted === 'found' ||
      warned.has(zip.WARNING_WRAPPED_ENTRIES_COUNT) ||
      (warned.has(zip.WARNING_TRAILING_CENTRAL_DIRECTORY_DATA) &&
        !(await onlyZip64End(file, directoryOffset + directoryLength)))
    )
      notes.push('zipUnlisted');
    else if (unlisted === 'partial') notes.push('zipPartlyChecked');
    if (warned.has(zip.WARNING_PREPENDED_DATA)) notes.push('zipBefore');
    if (warned.has(zip.WARNING_APPENDED_DATA)) notes.push('zipAfter');
    if (guessed) notes.push(`zipNames${guessed}`);

    const archive = new ZipArchive(
      zip,
      await createCRC32(),
      working,
      file,
      notes
    );
    for (const e of entries as FileEntry[]) {
      if (!e.uncompressedSize && holds(e) && e.compressedSize <= TINY)
        await archive.proveEmpty(e);
      archive.add(e);
    }
    for (const [path, nodes] of archive.folders) {
      // 폴더가 제 이름을 가짐 (안의 파일들이 그 경로로 담겨 있으므로)
      nodes.sort((a, b) => Number(b.dir) - Number(a.dir));
      uniqueNames(nodes, path);
      for (const n of nodes) if (!n.dir) archive.nodes.set(n.path, n);
    }
    return archive;
  }

  /**
   * 경로대로 폴더에 들어감 (목록에 폴더 항목이 따로 없어도 경로에 나오면 만듦)
   * 한도를 넘으면 거기까지만 만들고, 남은 경로는 이름의 일부로 (빠지는 파일은 없게)
   */
  private enter(parts: string[]): { path: string; rest: string[] } {
    let path = '/';
    for (const [i, part] of parts.entries()) {
      const next = childPath(path, part);
      if (!this.folders.has(next)) {
        if (
          i >= MAX_DEPTH ||
          next.length > MAX_PATH ||
          this.folders.size > MAX_FOLDERS
        )
          return { path, rest: parts.slice(i) };
        this.makeFolder(path, next, part);
      }
      path = next;
    }
    return { path, rest: [] };
  }

  private makeFolder(above: string, path: string, name: string) {
    const node: Node = { name: name || '_', path, dir: true, size: 0 };
    this.folders.get(above)!.push(node);
    this.folders.set(path, []);
    this.dirs.set(path, node);
  }

  private add(source: FileEntry) {
    const { filename } = source;
    // 맨 앞의 /와 겹친 /도 이름의 일부이므로 빈 이름의 폴더로 보임
    const parts = filename.split('/');
    const times = timesOf(source);
    if (source.directory as boolean) {
      if (filename.endsWith('/')) parts.pop();
      const { path, rest } = this.enter(parts);
      let own = path;
      if (rest.length) {
        const name = rest.join('/');
        own = childPath(path, name);
        if (!this.folders.has(own)) this.makeFolder(path, own, name);
      }
      if (own !== '/') Object.assign(this.dirs.get(own)!, times);
      // 폴더라고 적고 내용을 넣어 둔 것은 파일로도 보임
      if (!this.holds(source)) return;
    }
    const last = parts.pop() ?? '';
    const { path, rest } = this.enter(parts);
    const name = [...rest, last].join('/') || '_';
    this.folders.get(path)!.push({
      name,
      path: childPath(path, name),
      dir: false,
      size: source.uncompressedSize,
      ...times,
      ...(source.encrypted
        ? { encrypted: true, closed: 'password' as const }
        : !METHODS.includes(source.compressionMethod) && {
            closed: 'method' as const,
          }),
      source,
    });
  }

  info(session: number): DiskImageInfo {
    const { size } = this.file;
    return {
      session,
      table: 'zip',
      partitions: [{ index: 0, start: 0, size, type: 'ZIP', fs: 'zip' }],
      notes: this.notes,
      format: 'zip',
      size,
    };
  }

  list(path: string) {
    const nodes = this.folders.get(path);
    if (!nodes) throw new Error('no such folder');
    return { entries: nodes.map(entryOf), partial: false };
  }

  /** 모든 폴더 */
  all() {
    return [...this.folders.values()];
  }
  static entryOf = entryOf;

  private node(path: string) {
    const node = this.nodes.get(path);
    if (!node?.source) throw new Error('no such file');
    return { node, source: node.source };
  }

  /** 크기를 0으로 적었지만 내용이 들어 있음 (열면 손상으로 나옴) */
  hides(path: string) {
    const { source } = this.node(path);
    return !source.uncompressedSize && this.holds(source);
  }
  private holds = (source: FileEntry) =>
    holds(source) && !this.empties.has(source);

  /** 빈 내용을 길게 압축한 것인지 풀어 봄 (Go는 다섯 바이트로 적음) */
  private async proveEmpty(source: FileEntry) {
    let size = 0;
    try {
      await this.read(source, (bytes) => void (size += bytes.length));
    } catch {
      return;
    }
    if (!size) this.empties.add(source);
  }

  /** 풀 수 없으면 그 이유 */
  problem(path: string): string | undefined {
    const { node, source } = this.node(path);
    if (node.closed)
      return node.closed === 'password' ? 'ZIP_ENCRYPTED' : 'ZIP_METHOD';
    // 압축하지 않은 것은 ZIP 파일을 잘라 쓰므로 제한이 없음
    if (source.compressionMethod && source.uncompressedSize > DISK_OPEN_LIMIT)
      return 'DISK_FILE_TOO_LARGE';
    return undefined;
  }

  /** 푼 내용과, 목록에 적힌 것과 다른 점 */
  content(path: string) {
    if (this.last?.path !== path) {
      const last = { path, content: this.unpack(path) };
      this.last = last;
      // 드라이브를 다시 연결하면 읽히도록 실패는 남기지 않음
      last.content.catch(() => {
        if (this.last === last) this.last = undefined;
      });
    }
    return this.last.content;
  }

  private async unpack(path: string): Promise<Content> {
    const problem = this.problem(path);
    if (problem) throw new ZipProblem(problem);
    const { source } = this.node(path);
    // 압축하지 않은 것은 옮겨 담지 않고 ZIP 파일의 그 자리를 잘라 씀
    const stored = !source.compressionMethod;
    const blobs: Blob[] = [];
    let parts: Uint8Array<ArrayBuffer>[] = [];
    let held = 0;
    /** 큰 파일만 따로 씀 (여러 파일을 함께 풀어도 섞이지 않게) */
    let big: IHasher | undefined;
    const { at, differs } = await this.read(source, async (bytes) => {
      parts.push(bytes);
      held += bytes.length;
      if (held < PIECE) return;
      this.working();
      big ??= await createCRC32();
      for (const part of parts) big.update(part);
      if (!stored) blobs.push(new Blob(parts));
      parts = [];
      held = 0;
    });
    const crc = big ?? this.crc.init();
    for (const part of parts) crc.update(part);
    const right = (source.signature ?? 0) >>> 0;
    const suspect =
      parseInt(crc.digest(), 16) !== right
        ? 'crc'
        : differs
          ? 'header'
          : undefined;

    if (stored && at === undefined) throw new ZipProblem('ZIP_DAMAGED');
    return {
      blob: () =>
        stored
          ? this.file.slice(at, at! + source.uncompressedSize)
          : new Blob([...blobs, ...parts]),
      ...(!big && { bytes: joined(parts, held) }),
      ...(stored && { at }),
      ...(suspect && { suspect }),
    };
  }

  /** 이름, 크기 등이 목록과 다른지 (안드로이드가 정렬하려고 넣는 빈칸 같은 형식의 문제는 아님) */
  private differs({ warnings = [] }: FileEntry) {
    const { zip } = this;
    const reasons = [
      zip.WARNING_MISMATCHED_LOCAL_FILE_HEADER_FILENAME,
      zip.WARNING_MISMATCHED_LOCAL_FILE_HEADER_BIT_FLAG,
      zip.WARNING_MISMATCHED_LOCAL_FILE_HEADER_COMPRESSION_METHOD,
      zip.WARNING_MISMATCHED_LOCAL_FILE_HEADER_CRC32_OR_SIZES,
    ];
    return warnings.some((w) => reasons.includes(w.reason));
  }

  /** 같은 항목은 한 번에 하나씩 (zip.js가 읽을 때마다 항목에 적힌 자리와 경고를 새로 씀) */
  private read(source: FileEntry, each: Each) {
    const before = this.reading.get(source) ?? Promise.resolve();
    const now = before
      .catch(() => undefined)
      .then(() => this.readNow(source, each));
    this.reading.set(source, now);
    return now;
  }

  /** at: 내용이 시작하는 자리, differs: 앞의 헤더가 목록과 다름 */
  private async readNow(
    source: FileEntry,
    each: Each
  ): Promise<{ at?: number; differs: boolean }> {
    const { zip } = this;
    try {
      await source.getData(new WritableStream({ write: each }), {
        // 목록과 파일 앞의 헤더가 다르면 막지 않고 알림
        checkLocalDirectory: false,
        checkLocalFilename: true,
      });
    } catch (error) {
      if (error instanceof Enough) return { differs: false };
      console.warn('[Worker] ZIP entry failed:', error);
      if (unreadable(error)) throw error;
      throw new ZipProblem(
        (error as Error).message === zip.ERR_UNSUPPORTED_COMPRESSION
          ? 'ZIP_METHOD'
          : 'ZIP_DAMAGED'
      );
    }
    return {
      at: source.localDirectory?.dataOffset,
      differs: this.differs(source),
    };
  }

  async extents(path: string): Promise<DiskFileExtents> {
    const { at, suspect, ...content } = await this.content(path);
    const blob = content.blob();
    const { size } = blob;
    return at === undefined
      ? { size, extents: null, missing: 0, blob, suspect }
      : { size, extents: [{ offset: at, length: size }], missing: 0, suspect };
  }

  /** 파일의 형식과 확장자와 다른지를 채움, 확인할 수 없으면 거짓 */
  async check(entry: DiskEntry): Promise<boolean> {
    if (entry.dir) return true;
    // 비었다고 적고 내용을 넣어 둔 것은 확인하지 못한 것
    if (!entry.size) return !this.hides(entry.path);
    if (this.problem(entry.path)) return false;
    const { source } = this.node(entry.path);
    const want = Math.min(entry.size, CONTENT_HEAD);
    const head = new Uint8Array(want);
    let n = 0;
    try {
      await this.read(source, (bytes) => {
        const part = bytes.subarray(0, want - n);
        head.set(part, n);
        n += part.length;
        // 앞부분만 필요하므로 그만 풂
        if (n === want) throw new Enough();
      });
    } catch {
      return false;
    }
    if (n < want) return false;
    entry.content = detectContent(head);
    if (mismatched(entry.name, entry.content)) entry.mismatch = true;
    return true;
  }
}

/** 내용이 들어 있는지 (빈 내용을 압축하면 두 바이트, 암호를 걸면 머리가 붙음) */
const holds = (e: FileEntry) =>
  e.uncompressedSize > 0 || (!e.encrypted && e.compressedSize > 2);

type Each = (bytes: Uint8Array<ArrayBuffer>) => void | Promise<void>;

/** 필요한 만큼 읽어 그만둠 */
class Enough extends Error {}

function entryOf({ source: _, ...entry }: Node): DiskEntry {
  return entry;
}

/** 시각: 시간대가 있는 것(NTFS, 유닉스)을 먼저, 없으면 적힌 벽시계 시각 그대로 */
function timesOf(e: FileEntry): Partial<DiskEntry> {
  const ntfs = e.extraFieldNTFS;
  // 맥의 Finder는 UnixType1에 적음
  const unix =
    e.extraFieldExtendedTimestamp ??
    e.extraFieldUnixType1 ??
    e.extraFieldPkwareUnix;
  const ms = (date?: Date) => {
    const value = date?.getTime();
    return value === undefined || Number.isNaN(value) ? undefined : value;
  };
  // NTFS의 0은 기록하지 않은 것
  if (ntfs?.rawLastModDate) {
    return {
      modified: ms(ntfs.lastModDate),
      ...(ntfs.rawCreationDate && { created: ms(ntfs.creationDate) }),
      ...(ntfs.rawLastAccessDate && { accessed: ms(ntfs.lastAccessDate) }),
    };
  }
  const modified = ms(unix?.lastModDate);
  if (modified !== undefined) return { modified };
  const dos = dosTime(e);
  return dos === undefined ? {} : { modified: dos, local: true };
}

/** 중앙 디렉터리에 적힌 DOS 시각 (시간대 없음), 없는 날짜면 undefined */
function dosTime(e: FileEntry): number | undefined {
  const raw = Number(e.rawLastModDate) >>> 0;
  const date = raw >>> 16;
  const time = raw & 0xffff;
  const [y, mo, d] = [(date >> 9) + 1980, (date >> 5) & 15, date & 31];
  const [h, mi, s] = [time >> 11, (time >> 5) & 63, (time & 31) * 2];
  const at = Date.UTC(y, mo - 1, d, h, mi, s);
  const back = new Date(at);
  return back.getUTCMonth() === mo - 1 &&
    back.getUTCDate() === d &&
    back.getUTCHours() === h &&
    back.getUTCMinutes() === mi &&
    s < 60
    ? at
    : undefined;
}
