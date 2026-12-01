// src/types/global.d.ts
import type {
  WasmDetectTypeFunction,
  WasmDiskCloseFunction,
  WasmDiskExtentsFunction,
  WasmDiskListFunction,
  WasmDiskOpenFunction,
  WasmDiskReadFunction,
  WasmExifFunction,
  WasmPeFunction,
  WasmSearchFunction,
  WasmTextChunkFunction,
} from './worker/analysis.worker.types';

export {}; // 이 파일이 모듈임을 선언

declare module '*.png';

declare global {
  interface Window {
    // GA는 배포 도메인에서만 로드되므로 없을 수 있음
    gtag?: (
      command: 'config' | 'event' | 'js' | 'set',
      targetId: string,
      config?: Record<string, any>
    ) => void;
    dataLayer: any[];
  }

  interface DedicatedWorkerGlobalScope {
    readBlockSync(
      file: File,
      offset: number,
      length: number
    ): Uint8Array | null;
    // Go WASM이 초기화되면서 등록하는 전역 함수 (등록 전에는 undefined)
    Go?: typeof Go;
    searchFunc?: WasmSearchFunction;
    detectTypeFunc?: WasmDetectTypeFunction;
    exifFunc?: WasmExifFunction;
    textChunkFunc?: WasmTextChunkFunction;
    peFunc?: WasmPeFunction;
    diskOpenFunc?: WasmDiskOpenFunction;
    diskListFunc?: WasmDiskListFunction;
    diskExtentsFunc?: WasmDiskExtentsFunction;
    diskReadFunc?: WasmDiskReadFunction;
    diskCloseFunc?: WasmDiskCloseFunction;
  }

  class Go {
    constructor();
    run(instance: WebAssembly.Instance): Promise<void>;
    importObject: WebAssembly.Imports;
    argv: string[];
    env: Record<string, string>;
    exit(code: number): void;
  }
}
