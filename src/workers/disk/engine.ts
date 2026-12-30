/**
 * 디스크 엔진(engine/disk: The Sleuth Kit + libewf)을 부르는 곳
 * 이미지 파일은 엔진이 달라는 만큼만 읽어 줌 (통째로 메모리에 올리지 않음)
 */

import type { DiskUnlockState } from '@/types/worker/analysis.worker.types';

/** 원하는 자리에서 읽을 수 있는 파일 (읽지 못하면 예외) */
export interface DiskSource {
  name: string;
  size: number;
  read(offset: number, target: Uint8Array): number;
}

interface FsNode {
  stream_ops: object;
  node_ops: object;
  usedBytes: number;
}

/** emscripten이 만든 모듈에서 쓰는 것 */
export interface EngineModule {
  HEAPU8: Uint8Array;
  _malloc(size: number): number;
  _free(at: number): void;
  UTF8ToString(at: number): string;
  stringToNewUTF8(text: string): number;
  FS: {
    mkdir(path: string): void;
    unlink(path: string): void;
    writeFile(path: string, data: string): void;
    lookupPath(path: string): { node: FsNode };
    ErrnoError: new (errno: number) => Error;
  };
  [fn: `_ice_${string}`]: (...args: (number | bigint)[]) => number;
}

export type EngineFactory = (options: {
  readImage(image: number, offset: number, target: Uint8Array): number;
  locateFile?(name: string): string;
  instantiateWasm?: unknown;
}) => Promise<EngineModule>;

/** 읽기에 있었던 문제 (엔진의 ice_faults) */
export const FAULT = { read: 1, past: 2, corrupt: 4 } as const;
const EIO = 29;

/** 이미지를 읽지 못함 (USB를 뺐거나 파일이 바뀜): 망가진 폴더와 달리 하던 일을 멈춤 */
export class ImageFault extends Error {}
/** 엔진이 해석하지 못함 */
export class EngineError extends Error {}

/** BitLocker 볼륨의 잠금을 풀려고 한 결과 (엔진의 ice_unlock) */
interface UnlockAnswer {
  state: DiskUnlockState;
  /** 푼 방법, 필요한 복구 키의 번호 (라이브러리가 영어로 적은 것) */
  text: string;
  /** 풀렸을 때: 암호화되지 않은 자리가 섞여 있는지 */
  mixed?: boolean;
}
interface Unlock {
  start: number;
  size: number;
  secret: string;
}

/** 한 번에 읽는 최대 크기 */
const CHUNK = 1 << 20;

export class Engine {
  private sources = new Map<
    number,
    { files: DiskSource[]; ewf: boolean; unlocks: Unlock[] }
  >();
  private buffer = 0;

  private constructor(private wasm: EngineModule) {
    wasm.FS.mkdir('/ewf');
    this.buffer = wasm._malloc(CHUNK);
  }

  static async load(
    create: EngineFactory,
    options: Partial<Parameters<EngineFactory>[0]> = {}
  ): Promise<Engine> {
    const ready: { engine?: Engine } = {};
    const wasm = await create({
      ...options,
      readImage: (image, offset, target) => {
        try {
          return ready
            .engine!.sources.get(image)!
            .files[0].read(offset, target);
        } catch {
          return -1;
        }
      },
    });
    ready.engine = new Engine(wasm);
    return ready.engine;
  }

  /** 엔진 함수를 불러 JSON 대답을 받음 */
  call<T>(name: string, ...args: (number | string)[]): T {
    const { wasm } = this;
    const texts: number[] = [];
    try {
      const at = wasm[`_ice_${name}`](
        ...args.map((arg) => {
          if (typeof arg === 'number') return arg;
          texts.push(wasm.stringToNewUTF8(arg));
          return texts[texts.length - 1];
        })
      );
      const answer = JSON.parse(wasm.UTF8ToString(at));
      if (answer?.error !== undefined) throw new EngineError(answer.error);
      return answer;
    } finally {
      texts.forEach((at) => wasm._free(at));
    }
  }

  number(name: string, ...args: number[]): number {
    return this.wasm[`_ice_${name}`](...args);
  }

  /** target을 채움, 읽은 크기 (모자라면 끝, -1이면 읽지 못함) */
  fill(
    name: 'raw' | 'read' | 'stored',
    args: number[],
    offset: number,
    target: Uint8Array
  ): number {
    let done = 0;
    while (done < target.length) {
      const want = Math.min(CHUNK, target.length - done);
      const got = this.number(name, ...args, offset + done, this.buffer, want);
      if (got < 0) return done || -1;
      target.set(
        this.wasm.HEAPU8.subarray(this.buffer, this.buffer + got),
        done
      );
      done += got;
      if (got < want) break;
    }
    return done;
  }

  /** 윈도우의 WOF 압축 조각 하나를 풂 (chunk: 조각의 크기, 마지막 조각은 target이 더 짧음) */
  unpack(
    lzx: boolean,
    chunk: number,
    packed: Uint8Array,
    target: Uint8Array
  ): boolean {
    const { HEAPU8 } = this.wasm;
    const out = this.buffer + CHUNK / 2;
    HEAPU8.set(packed, this.buffer);
    const args = [this.buffer, packed.length, out, target.length, chunk];
    if (!this.number('unpack', +lzx, ...args)) return false;
    target.set(this.wasm.HEAPU8.subarray(out, out + target.length));
    return true;
  }

  open(id: number, files: DiskSource[], ewf: boolean) {
    this.sources.set(id, { files, ewf, unlocks: [] });
    try {
      if (ewf) files.forEach((file, i) => this.mount(id, i, file));
      return this.start(id);
    } catch (error) {
      this.close(id);
      throw error;
    }
  }

  private start(id: number) {
    const { files, ewf } = this.sources.get(id)!;
    if (!ewf) return this.call<OpenAnswer>('open', id, files[0].size, '');
    const paths = files.map((file, i) => this.path(id, i, file));
    return this.call<OpenAnswer>('open', id, 0, paths.join('\n'));
  }

  /** 읽지 못한 뒤에: 라이브러리들이 읽다 만 것을 기억하고 있으므로 처음부터 다시 엶 */
  reopen(id: number) {
    this.number('close', id);
    this.start(id);
    for (const { start, size, secret } of this.sources.get(id)!.unlocks)
      this.call('unlock', id, start, size, secret);
  }

  /** BitLocker 볼륨의 잠금을 풂 (풀리면 그 구간은 복호화한 내용으로 읽힘) */
  unlock(id: number, unlock: Unlock): UnlockAnswer {
    const { start, size, secret } = unlock;
    const answer = this.call<UnlockAnswer>('unlock', id, start, size, secret);
    const source = this.sources.get(id)!;
    if (answer.state === 'open')
      source.unlocks = [
        ...source.unlocks.filter((u) => u.start !== start),
        unlock,
      ];
    return answer;
  }

  close(id: number) {
    this.number('close', id);
    const files = this.sources.get(id)?.files ?? [];
    this.sources.delete(id);
    files.forEach((file, i) => {
      try {
        this.wasm.FS.unlink(this.path(id, i, file));
      } catch {
        // 날 이미지는 연결하지 않음
      }
    });
  }

  private path(id: number, index: number, file: DiskSource) {
    // libewf는 확장자의 순서로 조각을 앎, 이름의 글자는 쓰지 않음
    const ext = /\.([A-Za-z][0-9A-Za-z]{2})$/.exec(file.name)?.[1] ?? 'E01';
    return `/ewf/${id}-${index}.${ext}`;
  }

  /** 엔진이 파일로 여는 것: 이름만 만들고 내용은 부를 때 읽음 */
  private mount(id: number, index: number, file: DiskSource): string {
    const { FS } = this.wasm;
    const path = this.path(id, index, file);
    FS.writeFile(path, '');
    const { node } = FS.lookupPath(path);
    const attr = {
      dev: 1,
      ino: 1,
      mode: 0o100444,
      nlink: 1,
      uid: 0,
      gid: 0,
      rdev: 0,
      size: file.size,
      atime: new Date(0),
      mtime: new Date(0),
      ctime: new Date(0),
      blksize: 4096,
      blocks: Math.ceil(file.size / 4096),
    };
    node.node_ops = { ...node.node_ops, getattr: () => attr };
    node.stream_ops = {
      read: (
        _: unknown,
        heap: Uint8Array,
        at: number,
        length: number,
        position: number
      ) => {
        const size = Math.min(length, Math.max(file.size - position, 0));
        if (!size) return 0;
        try {
          return file.read(position, heap.subarray(at, at + size));
        } catch {
          this.number('fault');
          throw new FS.ErrnoError(EIO);
        }
      },
      llseek: (stream: { position: number }, offset: number, whence: number) =>
        offset +
        (whence === 1 ? stream.position : whence === 2 ? file.size : 0),
    };
    return path;
  }
}

export interface OpenAnswer {
  size: number;
  ewf: boolean;
  info: Record<string, string>;
}

/** 속성: 이름, 종류, 번호, 크기, 기록된 크기, 특성, 압축 단위, 건너뛸 크기, 조각들 */
export type AttrAnswer = [
  name: string,
  type: number,
  id: number,
  size: number,
  written: number,
  flags: number,
  unit: number,
  skip: number,
  runs: [block: number, count: number, flags: number][],
];

export interface MetaAnswer {
  type: number;
  flags: number;
  size: number;
  seq: number;
  /** 만든, 수정, 바뀐, 접근 시각 */
  times: [number, number, number, number];
  /** NTFS: 적힌 그대로의 시각들 (엔진은 1970년 전을 모름으로 바꿈) */
  written?: [number, number, number, number];
  links?: [
    parent: number,
    space: number,
    name: string,
    created: number,
    modified: number,
    changed: number,
    accessed: number,
  ][];
  /** exFAT: 만든·수정·접근 시각의 UTC와의 차이 (맨 위 비트가 꺼져 있으면 적지 않음) */
  zones?: [number, number, number];
  /** exFAT: 조각나지 않았다고 적혀 있음 (지워져도 자리를 정확히 앎), 첫 클러스터, 실제로 쓴 크기 */
  whole?: boolean;
  first?: number;
  valid?: number;
  /** NTFS: 속성을 다 읽지 못함 */
  broken?: boolean;
  /** 내용의 자리를 적은 곳(간접 블록 등)이 손상됐거나 이미지 밖임 */
  torn?: boolean;
  /** CD: 큰 파일을 나눠 적어 같은 이름의 다음 기록에 이어짐 */
  more?: boolean;
  /** NTFS: 폴더처럼 색인을 가짐 (내용이 없는 것이 정상) */
  index?: boolean;
  /** 유닉스 계열: 권한 비트, 소유자, 링크가 가리키는 경로, 지운 시각(ext) */
  mode?: number;
  uid?: number;
  gid?: number;
  link?: string;
  removed?: number;
  attrs: AttrAnswer[];
}

export interface NameAnswer {
  name: string;
  addr: number;
  seq: number;
  type: number;
  flags: number;
  meta: MetaAnswer | null;
}
