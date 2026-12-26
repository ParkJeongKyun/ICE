/// <reference lib="webworker" />

/** 워커에서 잡지 못한 오류를 화면에 알림 (어느 요청의 것인지는 알 수 없음) */
export function reportUncaught(scope: DedicatedWorkerGlobalScope) {
  const report = () =>
    scope.postMessage({ status: 'ERROR', errorCode: 'WORKER_ERROR' });
  scope.addEventListener('error', report);
  scope.addEventListener('unhandledrejection', report);
}
