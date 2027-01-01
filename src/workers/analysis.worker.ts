/// <reference lib="webworker" />
import { reportUncaught } from './reportUncaught';
import {
  AnalysisWorkerRequest,
  DiskFileMatch,
  DiskFindStep,
  DiskLostStep,
  DiskUnlockResult,
  DiskHashStep,
  DiskLocateStep,
  DiskScanStep,
  EngineType,
  WasmDetectTypeFunction,
  WasmExifFunction,
  WasmPeFunction,
  WasmTextChunkFunction,
} from '@/types/worker/analysis.worker.types';
import type { AnalysisStatus, PeInfo } from '@/types';
import { createMD5, createSHA1, type IHasher } from 'hash-wasm';
import { createStats, calculateProgressInterval } from './utils';
import {
  fetchWasmWithCache,
  cleanupOldWasmCache,
  deleteWasmCache,
  instantiateWasmWithCache,
  WASM_NOT_FOUND,
} from './utils/wasmLoader';
import { parseExifDataInWorker } from '@/workers/utils/exifParser';
import {
  DISK_WORKER_NAME,
  DISK_RUNTIME_PATH,
  GO_RUNTIME_PATH,
  WASM_MANIFEST,
} from '@/constants/wasm';
import {
  searchBytes,
  type BytePattern,
  type SearchCursor,
} from '@/utils/byteSearch';
import { FileFinder, readAround } from '@/utils/diskContent';
import { DiskIndex } from '@/utils/diskIndex';
import { Engine, type EngineFactory } from './disk/engine';
import { EWF_MISSING, EWF_MIXED, EWF_TOO_LARGE } from './disk/ewf';
import { DiskSessions, NoSession, type ScanStep } from './disk/sessions';
import { blobSource } from './disk/source';
import { isZip } from '@/utils/diskImage';
import { unreadable, ZipProblem } from './zip/archive';
import { ZipSessions } from './zip/sessions';
import { isPeFile, isTextNotType, TYPE_HEAD } from '@/utils/fileType';

declare const self: DedicatedWorkerGlobalScope;

/**
 * 분석 가능한 파일 카테고리 정의
 */
const FILE_CATEGORY = {
  IMAGE: 'image',
  PE: 'pe',
  UNKNOWN: 'unknown',
} as const;

type FileCategory = (typeof FILE_CATEGORY)[keyof typeof FILE_CATEGORY];

/**
 * 분석 요청 시 core/엔진 로딩 완료를 기다리는 최대 시간
 * (PROCESS_ANALYSIS 최소 타임아웃 30초보다 충분히 짧아야 함)
 */
const ENGINE_WAIT_MS = 15000;
/** 실행 파일은 엔진이 통째로 메모리에 올리므로 이보다 크면 분석하지 않음 */
const PE_LIMIT = 256 * 1024 * 1024;
// 디스크 엔진은 탐색기를 처음 쓸 때 받으므로 느린 회선에서도 기다림 (DISK_OPEN 시간 제한 5분 안에서)
const DISK_ENGINE_WAIT_MS = 270_000;
/** 디스크 전체 해시를 계산할 때 엔진에서 한 번에 읽는 크기 */
const DISK_HASH_READ = 4 * 1024 * 1024;
/** 이미지 전체를 훑을 때 한 토막의 크기: 항목 수나 시간 (그사이 폴더 읽기가 오래 기다리지 않게) */
const DISK_SCAN_COUNT = 5000;
const DISK_SCAN_MS = 300;
/** 파일의 주인을 찾을 때 엔진이 한 번에 훑는 시간 (그사이 압축된 파일에서도 찾으므로 짧게) */
const DISK_LOCATE_MS = 100;

/** Go WASM이 self에 등록하는 전역 함수 이름 */
type WasmFunctionName =
  | 'detectTypeFunc'
  | 'exifFunc'
  | 'textChunkFunc'
  | 'peFunc';

/**
 * 분석 워커 클래스
 * EXIF 파싱, 패턴 검색, WASM 관리
 */
class AnalysisWorker {
  // 📊 [최적화된 로깅] 배열 대신 '단순 숫자 변수'만 사용
  private totalReadCount = 0;
  private totalReadBytes = 0;

  // ✅ 진행률 추적 변수
  private currentFileSize = 0;
  private currentFileName = '';
  private currentRequestId: string | undefined;
  private lastProgressReportBytes = 0;
  private progressReportInterval = 4 * 1024 * 1024;
  private progressStartTime = 0;
  /** 이어서 찾을 때 앞서 끝낸 양 */
  private progressBase = 0;

  // ✅ FileReaderSync를 사용한 동기 파일 읽기
  private syncReader = new FileReaderSync();

  // WASM 관련 변수
  private coreReady = false;
  private coreLoading: Promise<void> | null = null;
  private engineReady: Record<EngineType, boolean> = {
    image: false,
    pe: false,
    disk: false,
  };
  // 열린 디스크 이미지들 (엔진을 받은 뒤에)
  private disks: DiskSessions | null = null;
  // 열린 ZIP들 (엔진 없이 읽음, 번호가 음수)
  // (아주 큰 파일의 CRC를 확인하는 동안 시간 제한에 걸리지 않게 일하고 있다고 알림)
  private zips = new ZipSessions(() =>
    self.postMessage({ status: 'PROGRESS' })
  );
  // 해시를 계산할 때 엔진이 채워 주는 버퍼 (처음 쓸 때 만들어 다시 씀)
  private diskHashBuffer: Uint8Array | null = null;
  // 세션마다 이미지 전체의 색인 (ready가 아니면 아직 만드는 중)
  private diskIndexes = new Map<
    number,
    { index: DiskIndex; ready: boolean; checked: boolean; restart?: boolean }
  >();
  // 압축되거나 조각난 파일의 내용에서 찾는 중인 세션
  private diskFinders = new Map<number, FileFinder>();
  // 디스크 전체 해시를 계산하는 중인 세션 (토막 사이에 이어 쓰는 해시 상태)
  private diskHashing = new Map<
    number,
    { next: number; damaged: boolean; md5: IHasher; sha1: IHasher }
  >();

  // 엔진별 로딩 Promise (중복 요청 시 같은 로딩을 함께 대기)
  private engineLoading: Partial<Record<EngineType, Promise<void>>> = {};

  private wasmDetectTypeFunc: WasmDetectTypeFunction | null = null;
  private wasmExifFunc: WasmExifFunction | null = null;
  private wasmTextChunkFunc: WasmTextChunkFunction | null = null;
  private wasmPeFunc: WasmPeFunction | null = null;

  /** 파일의 한 부분을 읽음 (돌려준 배열은 다음에 읽을 때까지만 씀, 읽지 못하면 null) */
  private readBlock: (
    file: File,
    offset: number,
    length: number
  ) => Uint8Array | null = () => null;

  /**
   * Go WASM에서 호출할 전역 동기 함수 설정
   */
  setupReadBlockSync(): void {
    // Go WASM(syscall/js)은 JS에서 받은 값을 Go 쪽 GC가 돌 때까지 붙잡아 둠
    // 엔진 메모리는 작아 Go GC가 거의 돌지 않으므로, 읽을 때마다 새 배열을 넘기면
    // 다 쓴 조각이 쌓여 큰 파일 검색 한 번에 파일 크기만큼 메모리가 남음 (1GB 검색 → 약 1GB)
    // → 같은 버퍼를 다시 써서 넘김 (엔진은 받자마자 복사하고, 다음 읽기 전에는 다시 쓰지 않음)
    // 단, 버퍼는 워커가 끝날 때까지 남으므로 작은 읽기(검색의 4MB 조각 등)에만 씀
    // (PE 분석은 파일 전체를 한 번에 읽어, 버퍼를 키우면 그 크기만큼 계속 남음)
    const MAX_REUSE_BYTES = 8 * 1024 * 1024;
    let scratch = new Uint8Array(0);

    const readBlockSync = (
      file: File,
      offset: number,
      length: number
    ): Uint8Array | null => {
      try {
        this.totalReadCount++;

        const blob = file.slice(offset, offset + length);
        const buffer = this.syncReader.readAsArrayBuffer(blob);
        // 요청 길이가 아니라 실제로 읽은 양 (파일 끝을 넘는 요청은 잘림)
        this.totalReadBytes += buffer.byteLength;

        // ✅ 진행률 전송 (동적 간격마다)
        if (this.currentFileSize > 0 && this.currentRequestId !== undefined) {
          const bytesProcessed =
            this.totalReadBytes - this.lastProgressReportBytes;
          if (bytesProcessed >= this.progressReportInterval) {
            this.sendSearchProgress();
            this.lastProgressReportBytes = this.totalReadBytes;
          }
        }

        if (buffer.byteLength > MAX_REUSE_BYTES) return new Uint8Array(buffer);
        if (scratch.length < buffer.byteLength)
          scratch = new Uint8Array(buffer.byteLength);
        const view = scratch.subarray(0, buffer.byteLength);
        view.set(new Uint8Array(buffer));
        return view;
      } catch (e) {
        console.error('[Worker] readBlockSync error:', e);
        return null;
      }
    };
    (
      self as DedicatedWorkerGlobalScope & {
        readBlockSync: typeof readBlockSync;
      }
    ).readBlockSync = readBlockSync;
    this.readBlock = readBlockSync;
  }

  /**
   * 진행률 초기화
   */
  private initProgress(
    fileSize: number,
    requestId: string,
    fileName: string = '',
    base: number = 0
  ): void {
    this.progressBase = base;
    this.totalReadCount = 0;
    this.totalReadBytes = 0;
    this.lastProgressReportBytes = 0;
    this.currentFileSize = fileSize;
    this.currentFileName = fileName;
    this.currentRequestId = requestId;
    this.progressReportInterval = calculateProgressInterval(fileSize).bytes;
    this.progressStartTime = performance.now();
  }

  /**
   * 검색 진행률 전송 (StandardWorkerResponse 형식)
   */
  private sendSearchProgress(): void {
    const requestId = this.currentRequestId;
    if (requestId === undefined) return;

    const duration = performance.now() - this.progressStartTime;

    self.postMessage({
      status: 'PROGRESS',
      taskType: 'SEARCH',
      stats: createStats(
        requestId,
        duration,
        this.progressBase + this.totalReadBytes,
        this.currentFileSize,
        this.currentFileName
      ),
    });
  }

  /**
   * 특정 전역 함수가 등록될 때까지 대기 (WASM 초기화 확인용)
   */
  private async waitForFunctions(
    fnNames: WasmFunctionName[],
    timeoutMs: number = 10000
  ): Promise<void> {
    const start = Date.now();
    while (fnNames.some((name) => typeof self[name] !== 'function')) {
      if (Date.now() - start > timeoutMs) {
        throw new Error(
          `TIMEOUT: WASM functions not registered: ${fnNames.join(', ')}`
        );
      }
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }

  /**
   * Core 초기화를 한 번만 시작하고, 진행 중인 초기화 Promise를 반환
   */
  ensureCore(): Promise<void> {
    if (!this.coreLoading) {
      this.coreLoading = this.initCoreWasm();
    }
    return this.coreLoading;
  }

  /**
   * 엔진 로딩을 한 번만 시작하고, 진행 중이면 같은 Promise를 반환
   * (실패 시 Promise를 제거하여 다음 요청에서 재시도 가능)
   */
  private ensureEngine(
    engineType: EngineType,
    path: string = WASM_MANIFEST[engineType]
  ): Promise<void> {
    if (this.engineReady[engineType]) return Promise.resolve();

    if (!this.engineLoading[engineType]) {
      this.engineLoading[engineType] = this.initEngine(
        engineType,
        path
      ).finally(() => {
        delete this.engineLoading[engineType];
      });
    }
    return this.engineLoading[engineType]!;
  }

  /**
   * Promise를 최대 ms까지 기다림 (완료 시 true, 실패/시간 초과 시 false)
   */
  private async waitWithTimeout(
    promise: Promise<unknown>,
    ms: number
  ): Promise<boolean> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<boolean>((resolve) => {
      timer = setTimeout(() => resolve(false), ms);
    });
    try {
      return await Promise.race([
        promise.then(
          () => true,
          () => false
        ),
        timeout,
      ]);
    } finally {
      clearTimeout(timer);
    }
  }

  private isNotFound(error: unknown): boolean {
    return error instanceof Error && error.message === WASM_NOT_FOUND;
  }

  /**
   * Go WASM 로드 → 실행 → 전역 함수 등록 대기 (core/엔진 공통)
   * 실패 시 해당 캐시를 삭제하여 다음 로드 때는 서버에서 새로 받도록 함
   * (인스턴스화는 됐지만 함수 등록이 안 되는 등 캐시된 파일이 현재 코드와 맞지 않는 경우)
   */
  private async runGoWasm(
    path: string,
    fnNames: WasmFunctionName[],
    /** 엔진이 멈춤 (조작된 파일 때문에 죽음): 다음 파일부터 새로 띄우게 */
    onExit: () => void
  ): Promise<void> {
    try {
      // 멈춘 엔진의 함수가 남아 있으면 준비된 것으로 보임
      for (const name of fnNames) delete self[name];
      const go = new self.Go!();
      const result = await instantiateWasmWithCache(path, go.importObject);

      go.run(result.instance)
        .catch((err) => console.error(`[Worker] go.run error (${path}):`, err))
        .finally(onExit);

      await this.waitForFunctions(fnNames);
    } catch (error) {
      if (!this.isNotFound(error)) await deleteWasmCache(path);
      throw error;
    }
  }

  /**
   * WASM 초기화 (Core)
   */
  private async initCoreWasm(): Promise<void> {
    try {
      self.importScripts(GO_RUNTIME_PATH);
      if (typeof self.Go !== 'function') {
        throw new Error('Go class not found');
      }

      await this.runGoWasm(WASM_MANIFEST.core, ['detectTypeFunc'], () => {
        this.coreReady = false;
        this.coreLoading = null;
      });

      this.wasmDetectTypeFunc = self.detectTypeFunc!;
      this.coreReady = true;
      self.postMessage({ status: 'WASM_READY' });
    } catch (error) {
      console.error('[Worker] Core WASM init error:', error);
      self.postMessage({
        status: 'ERROR',
        errorCode: this.isNotFound(error) ? 'APP_UPDATED' : 'WASM_LOAD_FAILED',
      });
    }
  }

  /**
   * 엔진 로드 (Image, PE 등)
   */
  async loadEngine(
    id: string,
    engineType: EngineType,
    path: string
  ): Promise<void> {
    try {
      await this.ensureEngine(engineType, path);
      self.postMessage({ id, status: 'SUCCESS', taskType: 'LOAD_ENGINE' });
    } catch (error) {
      console.error(`[Worker] ${engineType} engine init error:`, error);
      self.postMessage({
        id,
        status: 'ERROR',
        taskType: 'LOAD_ENGINE',
        errorCode: this.isNotFound(error)
          ? 'APP_UPDATED'
          : 'ENGINE_LOAD_FAILED',
      });
    }
  }

  /**
   * 엔진 WASM 인스턴스화 및 함수 등록 대기
   */
  private async initEngine(
    engineType: EngineType,
    path: string
  ): Promise<void> {
    const stopped = () => {
      this.engineReady[engineType] = false;
    };
    if (engineType === 'image') {
      await this.runGoWasm(path, ['exifFunc', 'textChunkFunc'], stopped);
      this.wasmExifFunc = self.exifFunc!;
      this.wasmTextChunkFunc = self.textChunkFunc!;
    } else if (engineType === 'disk') {
      this.disks = new DiskSessions(await this.loadDiskEngine(path));
    } else {
      await this.runGoWasm(path, ['peFunc'], stopped);
      this.wasmPeFunc = self.peFunc!;
    }
    this.engineReady[engineType] = true;
  }

  /** 디스크 엔진 (The Sleuth Kit + libewf, engine/disk) */
  private async loadDiskEngine(path: string): Promise<Engine> {
    try {
      self.importScripts(DISK_RUNTIME_PATH);
    } catch (error) {
      // 배포로 파일이 바뀐 것과 연결이 끊긴 것을 구별하게, wasm을 받아 봄
      await fetchWasmWithCache(path);
      throw error;
    }
    const create = (self as unknown as { createDiskEngine: EngineFactory })
      .createDiskEngine;
    return new Promise((resolve, reject) => {
      Engine.load(create, {
        instantiateWasm: (
          imports: WebAssembly.Imports,
          done: (instance: WebAssembly.Instance) => void
        ) => {
          instantiateWasmWithCache(path, imports).then(
            ({ instance }) => done(instance),
            reject
          );
          return {};
        },
      }).then(resolve, reject);
    });
  }

  /**
   * 분석 직전 엔진 준비 (로딩 중이면 잠시 기다림, 첫 방문 직후 파일을 연 경우 등)
   */
  private async prepareEngine(
    engineType: EngineType,
    waitMs = ENGINE_WAIT_MS
  ): Promise<boolean> {
    if (!this.engineReady[engineType]) {
      await this.waitWithTimeout(this.ensureEngine(engineType), waitMs);
    }
    return this.engineReady[engineType];
  }

  /**
   * 파일 타입 감지 및 카테고리 분류
   */
  private getFileInfo(file: File): {
    mimeType: string;
    extension: string;
    category: FileCategory;
  } {
    let mimeType: string | undefined;
    let extension: string | undefined;

    if (this.wasmDetectTypeFunc) {
      const typeResult = this.wasmDetectTypeFunc(file);
      if (typeResult.success && typeResult.data) {
        mimeType = typeResult.data.mimeType;
        extension = typeResult.data.extension;
      }
    }
    if (mimeType) {
      const read = (from: number, size: number) =>
        this.syncReader.readAsArrayBuffer(file.slice(from, from + size));
      const head = read(0, TYPE_HEAD);
      // 앞머리를 글처럼 꾸민 실행 파일: 앞머리에 적힌 자리에 PE 머리가 있음
      const isPe = () =>
        head.byteLength >= 64 &&
        String.fromCharCode(
          ...new Uint8Array(read(new DataView(head).getUint32(60, true), 4))
        ) === 'PE\0\0';
      if (isTextNotType(new Uint8Array(head), mimeType) && !isPe())
        mimeType = extension = undefined;
    }
    // core 엔진이 알아보지 못하는 AVIF (ISO 미디어 파일의 종류 칸으로)
    if (!mimeType || mimeType === 'application/octet-stream') {
      const head = new Uint8Array(
        this.syncReader.readAsArrayBuffer(file.slice(4, 12))
      );
      if (/^ftypavi[fs]$/.test(String.fromCharCode(...head))) {
        mimeType = 'image/avif';
        extension = 'avif';
      }
    }

    // 브라우저가 확장자로 짐작한 형식(file.type)은 쓰지 않음 (내용으로 알아본 것만 보임)
    mimeType = mimeType || 'application/octet-stream';
    extension = extension || '';

    let category: FileCategory = FILE_CATEGORY.UNKNOWN;
    if (mimeType.startsWith('image/')) {
      category = FILE_CATEGORY.IMAGE;
    } else if (isPeFile(mimeType, extension)) {
      category = FILE_CATEGORY.PE;
    }

    return { mimeType, extension, category };
  }

  /**
   * JSON 파싱 헬퍼 (WASM 응답 처리용)
   */
  private parseJsonData<T>(data: any): T | undefined {
    if (!data) return undefined;
    try {
      return typeof data === 'string' ? JSON.parse(data) : data;
    } catch (e) {
      console.error('[Worker] JSON parsing failed:', e);
      return undefined;
    }
  }

  /**
   * 이미지 파일 분석 로직
   */
  private analyzeImage(file: File, mimeType: string, extension: string) {
    let exifInfo = undefined;
    let textChunkData = undefined;
    let failed = false;

    // EXIF와 textChunk는 독립적이므로 한쪽 실패가 다른 쪽 결과에 영향을 주지 않도록 분리
    if (this.wasmExifFunc) {
      try {
        const wasmResult = this.wasmExifFunc(file, mimeType, extension);
        failed ||= !wasmResult?.success;
        if (wasmResult?.success && wasmResult.found) {
          exifInfo = parseExifDataInWorker(wasmResult.data || '{}');
        }
      } catch (e) {
        failed = true;
        console.warn('[Worker] EXIF analysis failed:', e);
      }
    }

    if (this.wasmTextChunkFunc && mimeType.includes('image/png')) {
      try {
        const pngResponse = this.wasmTextChunkFunc(file, mimeType, extension);
        failed ||= !pngResponse?.success;
        if (pngResponse?.success && pngResponse.found) {
          textChunkData = this.parseJsonData(pngResponse.data);
          failed ||= !textChunkData; // 없는 것이 아니라 읽지 못한 것
        }
      } catch (e) {
        failed = true;
        console.warn('[Worker] TextChunk analysis failed:', e);
      }
    }

    return { found: { exifInfo, textChunkData }, failed };
  }

  /**
   * PE 파일 분석 로직
   */
  private analyzePe(file: File, mimeType: string, extension: string) {
    let peData = undefined;
    let failed = false;

    try {
      const wasmResult = this.wasmPeFunc!(file, mimeType, extension);
      failed = !wasmResult?.success;
      if (wasmResult && wasmResult.success && wasmResult.found) {
        peData = this.parseJsonData(wasmResult.data) as PeInfo;
        failed ||= !peData;
        // 인증서 표의 주소는 가상 주소가 아니라 파일 안 위치 (PE 규격)
        for (const d of peData?.dataDirectories ?? [])
          if (d.name === 'Certificate') d.fileOffset = d.virtualAddress;
      }
    } catch (e) {
      failed = true;
      console.warn('[Worker] PE engine analysis failed:', e);
    }

    return { found: { peData }, failed };
  }

  /**
   * 파일 분석 (기본 타입 감지 + 선택적 플러그인 분석)
   */
  async processAnalysis(id: string, file: File): Promise<void> {
    try {
      this.initProgress(file.size, id);

      // 워커 시작 직후라면 core 초기화를 잠시 기다림
      if (!this.coreReady) {
        await this.waitWithTimeout(this.ensureCore(), ENGINE_WAIT_MS);
      }

      if (!this.coreReady || !this.wasmDetectTypeFunc) {
        throw new Error('WASM_NOT_READY');
      }

      const perfStart = performance.now();
      const { mimeType, extension, category } = this.getFileInfo(file);

      let analysisResult: any = {
        exifInfo: undefined,
        textChunkData: undefined,
        peData: undefined,
      };

      const engines = {
        core: true, // Core는 항상 사용됨
        image: false,
        pe: false,
      };

      // 활성화된 엔진이 아직 로딩 중이라 분석을 건너뛴 경우
      let engineNotReady = false;
      // 분석을 어떻게 했는지 (건너뛰었다면 그 이유, 화면 정보 패널에 보임)
      let analysis: AnalysisStatus = 'unsupported';

      switch (category) {
        case FILE_CATEGORY.IMAGE: {
          if (!(await this.prepareEngine('image'))) {
            engineNotReady = true;
            analysis = 'loading';
            break;
          }
          const { found, failed } = this.analyzeImage(
            file,
            mimeType,
            extension
          );
          analysisResult = { ...analysisResult, ...found };
          engines.image = true;
          analysis = failed ? 'failed' : 'done';
          break;
        }

        case FILE_CATEGORY.PE: {
          if (file.size > PE_LIMIT) {
            analysis = 'tooLarge';
            break;
          }
          if (!(await this.prepareEngine('pe'))) {
            engineNotReady = true;
            analysis = 'loading';
            break;
          }
          const { found, failed } = this.analyzePe(file, mimeType, extension);
          analysisResult = { ...analysisResult, ...found };
          engines.pe = true;
          analysis = failed ? 'failed' : 'done';
          break;
        }

        default:
          // 기본 분석 외 추가 작업 없음
          break;
      }

      const duration = performance.now() - perfStart;

      self.postMessage({
        id,
        status: 'SUCCESS',
        taskType: 'PROCESS_ANALYSIS',
        stats: createStats(
          id,
          duration,
          this.totalReadBytes,
          this.currentFileSize,
          file.name
        ),
        data: {
          mimeType,
          extension,
          ...analysisResult,
          engines,
          engineNotReady,
          analysis,
        },
      });
    } catch (error: any) {
      console.error('[Worker] processAnalysis error:', error);
      self.postMessage({
        id,
        status: 'ERROR',
        taskType: 'PROCESS_ANALYSIS',
        errorCode:
          error.message === 'WASM_NOT_READY'
            ? 'WASM_NOT_READY'
            : 'ANALYSIS_ERROR',
      });
    }
  }

  /**
   * 파일 전체에서 패턴 찾기
   */
  search(
    id: string,
    file: File,
    patterns: BytePattern[],
    from?: SearchCursor
  ): void {
    this.initProgress(file.size, id, file.name, from && Math.min(...from));
    const started = performance.now();
    try {
      const data = searchBytes(
        (offset, length) => {
          const bytes = this.readBlock(file, offset, length);
          if (!bytes) throw new Error('SEARCH_READ_FAILED');
          return bytes;
        },
        file.size,
        patterns,
        { from }
      );
      self.postMessage({
        id,
        status: 'SUCCESS',
        taskType: 'SEARCH',
        stats: createStats(
          id,
          performance.now() - started,
          this.totalReadBytes,
          this.currentFileSize,
          file.name
        ),
        data,
      });
    } catch (error) {
      console.error('[Worker] search failed:', error);
      self.postMessage({
        id,
        status: 'ERROR',
        taskType: 'SEARCH',
        errorCode: 'SEARCH_ERROR',
      });
    }
  }

  /**
   * 목록이 달라져 앞서 만든 전체 색인은 버림 (다음에 찾을 때 다시), 만드는 중이면 처음부터 다시 만들게
   */
  private staleIndex(session: number) {
    const made = this.diskIndexes.get(session);
    if (made?.ready) this.diskIndexes.delete(session);
    else if (made) made.restart = true;
  }

  /**
   * 디스크 이미지 탐색
   * 엔진은 탐색기를 처음 열 때 받아 오고, 열린 이미지는 DiskSessions에 번호로 보관됨
   * (워커가 재시작되면 세션이 사라지므로 DISK_SESSION_LOST를 받은 화면이 이미지를 다시 엶)
   */
  private async disk(data: AnalysisWorkerRequest): Promise<void> {
    const {
      type,
      id,
      file,
      files,
      session,
      partition,
      diskPath,
      offset,
      length,
      step,
      check,
      query,
      patterns,
      from,
      max,
      offsets,
      size,
      restart,
      secret,
      secrets,
    } = data;
    const fail = (errorCode: string) =>
      self.postMessage({ id, status: 'ERROR', taskType: type, errorCode });
    const ok = (result: unknown, transfer: Transferable[] = []) =>
      self.postMessage(
        { id, status: 'SUCCESS', taskType: type, data: result },
        transfer
      );
    // 실패 이유는 콘솔에만, 세션이 없다는 오류면 화면이 이미지를 다시 열도록 따로 알림
    let lost = false;
    let reason = '';
    const onDisk = <T>(work: (disks: DiskSessions) => T): T | undefined => {
      try {
        return work(this.disks!);
      } catch (error) {
        lost = error instanceof NoSession;
        reason = error instanceof Error ? error.message : '';
        console.warn(`[Worker] ${type} failed:`, error);
        // 엔진이 멈춤 (메모리가 모자라거나 조작된 이미지): 다음 요청부터 새로 띄움
        // (스택이 넘치면 RangeError로 나옴)
        if (
          error instanceof WebAssembly.RuntimeError ||
          error instanceof RangeError
        ) {
          this.disks = null;
          this.engineReady.disk = false;
        }
        return undefined;
      }
    };
    const failRead = (errorCode: string) =>
      fail(lost ? 'DISK_SESSION_LOST' : errorCode);

    // ZIP도 디스크 이미지와 같은 물음으로 (비동기로 풂)
    const zips = this.zips;
    const inZip = ZipSessions.owns(session);
    const onZip = async <T>(work: () => Promise<T>): Promise<T | undefined> => {
      try {
        return await work();
      } catch (error) {
        lost = error instanceof NoSession;
        reason =
          error instanceof ZipProblem
            ? error.message
            : unreadable(error)
              ? 'DISK_READ_FAILED'
              : '';
        console.warn(`[Worker] ${type} failed:`, error);
        return undefined;
      }
    };

    if (
      type === 'DISK_OPEN' &&
      !files?.length &&
      (await isZip(file!).catch(() => false))
    ) {
      const info = await onZip(() => zips.open(file!));
      return info ? ok(info) : fail(reason || 'ZIP_OPEN_FAILED');
    }
    if (type === 'DISK_OPEN') {
      if (!this.engineReady.disk) {
        // 배포 뒤 오래 열려 있던 페이지라 엔진 파일 이름이 바뀌었으면 새로고침 안내 (다른 엔진과 같게)
        let notFound = false;
        await this.waitWithTimeout(
          this.ensureEngine('disk').catch((error) => {
            notFound = this.isNotFound(error);
            throw error;
          }),
          DISK_ENGINE_WAIT_MS
        );
        if (!this.engineReady.disk)
          return fail(notFound ? 'APP_UPDATED' : 'DISK_ENGINE_FAILED');
      }
      const sources = (files?.length ? files : [file!]).map(blobSource);
      const info = onDisk((disks) => disks.open(sources, secrets));
      if (!info)
        return fail(
          {
            [EWF_MISSING]: 'DISK_EWF_SEGMENTS',
            [EWF_MIXED]: 'DISK_EWF_MIXED',
            [EWF_TOO_LARGE]: 'DISK_EWF_TOO_LARGE',
          }[reason] ?? 'DISK_OPEN_FAILED'
        );
      return ok(info);
    }
    // 닫기는 늘 성공 (워커가 다시 시작돼 세션이 이미 없어도 알림을 띄우지 않게)
    if (type === 'DISK_CLOSE') {
      if (inZip) zips.close(session!);
      else onDisk((disks) => disks?.close(session!));
      this.diskHashing.delete(session!);
      this.diskIndexes.delete(session!);
      this.diskFinders.delete(session!);
      return ok(undefined);
    }
    if (!inZip && !this.engineReady.disk) return fail('DISK_SESSION_LOST');

    if (inZip)
      switch (type) {
        case 'DISK_LIST': {
          const listing = await onZip(async () =>
            zips.archive(session!).list(diskPath ?? '/')
          );
          return listing ? ok(listing) : failRead('DISK_LIST_FAILED');
        }
        case 'DISK_EXTENTS': {
          const extents = await onZip(() =>
            zips.archive(session!).extents(diskPath!)
          );
          return extents ? ok(extents) : failRead(reason || 'DISK_READ_FAILED');
        }
        // 압축된 바이트에서 찾는 것은 뜻이 없으므로, 아래에서 파일마다 풀어서 찾음
        case 'DISK_FIND':
          return ok({ matches: [], damaged: 0 } satisfies DiskFindStep);
        case 'DISK_LOCATE': {
          const step = await onZip(() =>
            this.findInZip(session!, offsets ? (patterns ?? []) : null)
          );
          return step ? ok(step) : failRead('DISK_READ_FAILED');
        }
        // 색인을 만들고 찾는 것은 디스크 이미지와 함께
        case 'DISK_SCAN':
        case 'DISK_QUERY':
          break;
        default:
          return fail('DISK_READ_FAILED');
      }

    switch (type) {
      case 'DISK_UNLOCK': {
        const result = onDisk((disks) =>
          disks.unlock(session!, partition!, secret ?? '')
        );
        if (!result) return failRead('DISK_READ_FAILED');
        if (result.state === 'open') this.staleIndex(session!);
        return ok(result satisfies DiskUnlockResult);
      }
      case 'DISK_LIST': {
        const listing = onDisk((disks) =>
          disks.list(session!, partition!, diskPath ?? '/')
        );
        return listing ? ok(listing) : failRead('DISK_LIST_FAILED');
      }
      case 'DISK_SCAN': {
        if (step === 'stop') {
          this.diskIndexes.delete(session!);
          return ok({
            done: false,
            entries: 0,
            folders: 0,
            failed: 0,
            capped: false,
            unchecked: 0,
          } satisfies DiskScanStep);
        }
        if (step === 'start')
          this.diskIndexes.set(session!, {
            index: new DiskIndex(),
            ready: false,
            checked: !!check,
          });
        const building = this.diskIndexes.get(session!);
        const fresh = step === 'start' || !!building?.restart;
        if (building?.restart) {
          building.index = new DiskIndex();
          building.restart = false;
        }
        const scan = (from: DiskSessions | ZipSessions) =>
          from.scan(
            session!,
            fresh,
            DISK_SCAN_COUNT,
            DISK_SCAN_MS,
            building!.checked
          );
        const read =
          building &&
          (inZip
            ? await onZip(async () => scan(zips))
            : onDisk((disks) => scan(disks) as ScanStep));
        if (!read) {
          this.diskIndexes.delete(session!);
          return failRead('DISK_SCAN_FAILED');
        }
        const { index } = building;
        for (const { partition, entries } of read.folders)
          index.add(partition, entries);
        index.unread = read.failed;
        index.unchecked = read.unchecked;
        building.ready = read.done || index.capped;
        return ok({
          done: building.ready,
          entries: index.size,
          folders: read.read,
          failed: read.failed,
          capped: index.capped,
          unchecked: read.unchecked,
        } satisfies DiskScanStep);
      }
      case 'DISK_QUERY': {
        const found = this.diskIndexes.get(session!);
        if (!found?.ready || (query!.kind === 'mismatch' && !found.checked))
          return fail('DISK_NOT_SCANNED');
        return ok(found.index.query(query!, offset ?? 0, length ?? 0));
      }
      case 'DISK_EXTENTS': {
        const extents = onDisk((disks) =>
          disks.extents(session!, partition!, diskPath ?? '/')
        );
        return extents ? ok(extents) : failRead('DISK_READ_FAILED');
      }
      case 'DISK_READ': {
        const bytes = onDisk((disks) =>
          disks.read(session!, partition!, diskPath!, offset ?? 0, length ?? 0)
        );
        if (!bytes) return failRead('DISK_READ_FAILED');
        // 큰 조각은 복사하지 않고 넘김
        return ok(bytes, [bytes.buffer]);
      }
      case 'DISK_PEEK': {
        const bytes = new Uint8Array(length!);
        const res = onDisk((disks) => disks.raw(session!, offset!, bytes));
        if (!res) return failRead('DISK_READ_FAILED');
        const { read, damaged } = res;
        return ok({ bytes: bytes.slice(0, read), damaged });
      }
      case 'DISK_FIND': {
        const end = Math.min(...from!) + length!;
        let failed = false;
        const disk = readAround((at, target) => {
          const res = onDisk((disks) => disks.raw(session!, at, target));
          if (res) return res;
          failed = true;
          throw new Error('DISK_READ_FAILED');
        });
        try {
          const found = searchBytes(disk.read, size!, patterns!, {
            from,
            end,
            max,
            // 읽지 못한 곳(0으로 채워짐)에 걸친 것은 찾은 것이 아님
            skip: disk.pastDamage,
          });
          return ok({
            ...found,
            // 최대 개수에서 멈췄으면 거기까지만 (나머지는 이어 찾을 때 셈)
            damaged: disk.damagedIn(
              Math.min(...from!),
              Math.min(end, ...(found.next ?? []))
            ),
          } satisfies DiskFindStep);
        } catch (error) {
          if (failed) return failRead('DISK_READ_FAILED');
          throw error;
        }
      }
      case 'DISK_LOST': {
        const step = onDisk((disks) =>
          disks.lost(session!, partition!, !!restart, DISK_SCAN_MS)
        );
        if (!step) return failRead('DISK_READ_FAILED');
        if (step.done && step.folders > 0) this.staleIndex(session!);
        return ok(step satisfies DiskLostStep);
      }
      case 'DISK_LOCATE': {
        if (offsets)
          this.diskFinders.set(session!, new FileFinder(patterns ?? []));
        const finder = this.diskFinders.get(session!);
        const step: Partial<ReturnType<DiskSessions['locate']>> | undefined =
          finder &&
          (finder.waiting
            ? {}
            : onDisk((disks) =>
                disks.locate(
                  session!,
                  offsets ?? null,
                  finder.wanted,
                  DISK_LOCATE_MS
                )
              ));
        if (!finder || !step) {
          this.diskFinders.delete(session!);
          return failRead('DISK_READ_FAILED');
        }
        if (step.done !== undefined) finder.engine = step;
        finder.add(step.hard ?? []);
        const matches = finder.run(DISK_SCAN_MS, (f, at, size) =>
          onDisk((disks) =>
            disks.read(session!, f.partition, f.entry.path, at, size)
          )
        );
        if (lost) return failRead('DISK_READ_FAILED');
        const done = !!finder.engine.done && !finder.waiting;
        if (done) this.diskFinders.delete(session!);
        return ok({
          spots: step.spots ?? null,
          owners: step.owners ?? [],
          matches,
          failed: finder.engine.failed ?? 0,
          unread: (finder.engine.unread ?? 0) + finder.unread,
          capped: finder.capped,
          done,
        } satisfies DiskLocateStep);
      }
      case 'DISK_HASH': {
        // 한 토막만 계산하고 돌려줘, 큰 이미지도 시간 제한에 걸리지 않고 그사이 폴더 읽기도 됨
        const from = offset ?? 0;
        if (from === 0) {
          const [md5, sha1] = await Promise.all([createMD5(), createSHA1()]);
          this.diskHashing.set(session!, {
            next: 0,
            damaged: false,
            md5: md5.init(),
            sha1: sha1.init(),
          });
        }
        const state = this.diskHashing.get(session!);
        // 순서가 어긋나면 틀린 해시가 되므로 계산하지 않음
        if (!state || state.next !== from) return fail('DISK_READ_FAILED');
        const end = from + (length ?? 0);
        const buffer = (this.diskHashBuffer ??= new Uint8Array(DISK_HASH_READ));
        let finished = false;
        while (state.next < end && !finished) {
          const want = Math.min(DISK_HASH_READ, end - state.next);
          const got = onDisk((disks) =>
            // 잠금을 푼 볼륨이 있어도 이미지에 적힌 그대로 (취득할 때의 해시와 같게)
            disks.raw(session!, state.next, buffer.subarray(0, want), true)
          );
          if (!got) {
            this.diskHashing.delete(session!);
            return failRead('DISK_READ_FAILED');
          }
          const { read, damaged } = got;
          state.damaged ||= damaged;
          const bytes = buffer.subarray(0, read);
          state.md5.update(bytes);
          state.sha1.update(bytes);
          state.next += read;
          finished = read < want;
        }
        const step: DiskHashStep = {
          next: state.next,
          damaged: state.damaged,
        };
        if (finished) {
          this.diskHashing.delete(session!);
          step.hashes = {
            md5: state.md5.digest(),
            sha1: state.sha1.digest(),
          };
        }
        return ok(step);
      }
    }
  }

  /** ZIP 안의 파일을 하나씩 풀어 내용에서 찾는 한 토막 (patterns가 null이면 이어서) */
  private async findInZip(
    session: number,
    patterns: BytePattern[] | null
  ): Promise<DiskLocateStep> {
    const archive = this.zips.archive(session);
    if (patterns) {
      const made = new FileFinder(patterns);
      const { files, unread } = this.zips.searchable(session);
      if (made.wanted) made.add(files);
      made.engine = { unread: made.wanted ? unread : 0 };
      this.diskFinders.set(session, made);
    }
    const finder = this.diskFinders.get(session);
    if (!finder) throw new Error('no search to continue');
    const matches: DiskFileMatch[] = [];
    const until = performance.now() + DISK_SCAN_MS;
    do {
      const path = finder.current?.entry.path;
      if (path === undefined) break;
      const content = await archive.content(path).catch(() => undefined);
      const bytes = content?.bytes;
      const blob = !bytes && content?.blob();
      const read = (at: number, size: number) =>
        bytes
          ? bytes.subarray(at, at + size)
          : blob
            ? new Uint8Array(
                this.syncReader.readAsArrayBuffer(blob.slice(at, at + size))
              )
            : undefined;
      matches.push(
        ...finder.run(Infinity, (_file, at, size) => read(at, size), 1)
      );
    } while (performance.now() < until);
    const done = !finder.waiting;
    // 취소하고 새로 찾기 시작했으면 그것은 그대로
    if (done && this.diskFinders.get(session) === finder)
      this.diskFinders.delete(session);
    return {
      spots: patterns && [],
      owners: [],
      matches,
      failed: 0,
      unread: (finder.engine.unread ?? 0) + finder.unread,
      capped: finder.capped,
      done,
    };
  }

  /**
   * 메시지 핸들러
   */
  async handle(data: AnalysisWorkerRequest): Promise<void> {
    const { type, id, file, patterns, from, engineType, path } = data;

    switch (type) {
      case 'LOAD_ENGINE':
        if (engineType && path) {
          await this.loadEngine(id, engineType, path);
        }
        break;

      case 'SEARCH':
        if (file && patterns) this.search(id, file, patterns, from);
        break;

      case 'PROCESS_ANALYSIS':
        if (file) {
          await this.processAnalysis(id, file);
        }
        break;

      case 'DISK_OPEN':
      case 'DISK_LIST':
      case 'DISK_SCAN':
      case 'DISK_QUERY':
      case 'DISK_EXTENTS':
      case 'DISK_READ':
      case 'DISK_HASH':
      case 'DISK_FIND':
      case 'DISK_LOCATE':
      case 'DISK_PEEK':
      case 'DISK_LOST':
      case 'DISK_UNLOCK':
      case 'DISK_CLOSE':
        await this.disk(data);
        break;
    }
  }
}

reportUncaught(self);

// 워커 인스턴스 생성 및 메시지 리스너 등록
const analysisWorker = new AnalysisWorker();
analysisWorker.setupReadBlockSync();
self.addEventListener('message', (e: MessageEvent<AnalysisWorkerRequest>) => {
  analysisWorker.handle(e.data as AnalysisWorkerRequest);
});

// 워커 생성 직후 자동으로 Core WASM 초기화
// (디스크 탐색 전용 워커는 disk 엔진만 쓰므로 core를 받지 않음, 캐시 정리도 분석 워커에서만)
if (self.name !== DISK_WORKER_NAME) {
  analysisWorker.ensureCore();
  cleanupOldWasmCache();
}
