export const WASM_MANIFEST = {
  core: '/wasm/ice_core_260616.wasm',
  image: '/wasm/ice_image_261227.wasm',
  pe: '/wasm/ice_pe_260616.wasm',
  // 디스크 이미지 탐색 (탐색기를 열 때만 내려받음, DISK_RUNTIME_PATH와 함께)
  disk: '/wasm/ice_tsk_261228.wasm',
} as const;

export type WasmType = keyof typeof WASM_MANIFEST;

/** 디스크 탐색 전용으로 띄운 분석 워커의 이름 (이 워커는 core 엔진을 받지 않고 disk 엔진만 씀) */
export const DISK_WORKER_NAME = 'ice-disk';

/**
 * Go WASM 런타임 (wasm_exec.js)
 * Go 버전을 올려 wasm을 다시 빌드하면 쿼리 값도 함께 올려야 브라우저 HTTP 캐시에 남은 구버전 런타임을 쓰지 않음
 */
export const GO_RUNTIME_PATH = '/js/wasm_exec.js?v=go1.25.6';

/** 디스크 엔진의 런타임 (emscripten): wasm과 한 번에 만들어지는 짝이라 이름의 날짜를 함께 바꿈 */
export const DISK_RUNTIME_PATH = '/js/ice_tsk_261228.js';
