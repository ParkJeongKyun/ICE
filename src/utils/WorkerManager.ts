import {
  WorkerStats,
  WorkProgress,
  TaskMap,
  StandardWorkerResponse,
  ExecuteResponse,
} from '@/types/worker/index.worker.types';
import mitt, { Emitter } from 'mitt';

export type WorkerEvents = {
  /** 진행 중인 요청을 모두 합친 진행률 (없으면 null) */
  PROGRESS: WorkProgress | null;
  WASM_READY: void;
  ERROR: { code: string };
};

// 사용자 작업이 아닌 백그라운드 작업 (진행 중 상태로 UI를 잠그지 않음)
// (디스크 작업은 진행 중 상태를 보고하지 않는 전용 워커에서 돌아 여기 넣을 필요 없음)
const BACKGROUND_TASKS = new Set<keyof TaskMap>(['LOAD_ENGINE']);

// UUID v4 랜덤 생성 유틸
function generateUUID(): string {
  return crypto.randomUUID();
}

export class WorkerManager {
  private worker!: Worker;
  private workerFactory: () => Worker; // 워커 생성 함수(레시피) 보관
  private pendingRequests = new Map<
    string,
    {
      resolve: (value: ExecuteResponse<unknown>) => void;
      reject: (reason: Error) => void;
      /** 시간 제한을 처음부터 다시 잼 */
      keepAlive: () => void;
      /** 워커에 보낸 요청 */
      message: object;
      taskType: keyof TaskMap;
      file?: File; // HEIC/HEIF 썸네일 생성용
      quiet?: boolean; // 오류를 알리지 않음
      stats?: WorkerStats; // 마지막으로 알려 온 진행률
    }
  >();

  public events: Emitter<WorkerEvents>;
  private startProcessing?: () => void;
  private stopProcessing?: () => void;
  // ProcessContext에 보고한 진행 중 작업 수 (실제 대기 요청 수와 맞추는 데 사용)
  private reportedBusyCount = 0;

  // 기존 worker: Worker 대신 workerFactory 함수를 받습니다.
  constructor(
    workerFactory: () => Worker,
    callbacks?: {
      startProcessing?: () => void;
      stopProcessing?: () => void;
    }
  ) {
    this.workerFactory = workerFactory;
    this.events = mitt<WorkerEvents>();
    this.startProcessing = callbacks?.startProcessing;
    this.stopProcessing = callbacks?.stopProcessing;

    // 초기 워커 생성
    this.initWorker();
  }

  // 워커 초기화 및 리스너 부착
  private initWorker() {
    this.worker = this.workerFactory();
    this.setupListener();
  }

  // 워커 부활 프로세스 (기존 워커 죽이고 새로 생성)
  private respawnWorker() {
    console.warn('[WorkerManager] Respawning worker...');
    this.worker.terminate();
    this.initWorker(); // 새 워커 생성 후 리스너 다시 연결!
  }

  /**
   * 진행 중 상태를 실제 대기 요청 수와 일치시킴
   * (요청마다 start/stop을 직접 호출하면 경로별로 중복 호출되어 수가 어긋나므로,
   *  pendingRequests를 바꾼 뒤에는 항상 이 메서드로 동기화)
   */
  private syncProcessing() {
    this.emitProgress();
    let busyCount = 0;
    this.pendingRequests.forEach((req) => {
      if (!BACKGROUND_TASKS.has(req.taskType)) busyCount++;
    });

    for (; this.reportedBusyCount < busyCount; this.reportedBusyCount++) {
      this.startProcessing?.();
    }
    for (; this.reportedBusyCount > busyCount; this.reportedBusyCount--) {
      this.stopProcessing?.();
    }
  }

  /** 요청마다의 진행률을 합쳐 알림 (한 요청이 끝나도 다른 요청의 진행률은 남게) */
  private emitProgress() {
    const running = [...this.pendingRequests.values()].flatMap(
      ({ stats }) => stats ?? []
    );
    this.events.emit(
      'PROGRESS',
      running.length
        ? {
            done: running.reduce((n, s) => n + s.processedBytes, 0),
            total: running.reduce((n, s) => n + s.totalBytes, 0),
          }
        : null
    );
  }

  /**
   * 대기 중인 모든 요청을 실패 처리
   */
  private rejectAll(errorCode: string) {
    this.pendingRequests.forEach((req) => {
      req.reject(new Error(errorCode));
    });
    this.pendingRequests.clear();
    this.syncProcessing();
  }

  // 외부에서 워커를 강제로 재시작할 수 있도록 공개 메서드 추가
  public restart(errorCode: string = 'WORKER_RESTARTED') {
    this.rejectAll(errorCode);
    if (this.terminated) return;
    this.respawnWorker();
  }

  private setupListener() {
    // 1️⃣ 메시지 수신 리스너
    this.worker.onmessage = (e: MessageEvent<StandardWorkerResponse>) => {
      const { status, data, stats, errorCode, id } = e.data;
      const targetId = id ?? stats?.id ?? '';

      switch (status) {
        case 'WASM_READY':
          this.events.emit('WASM_READY');
          break;

        case 'PROGRESS':
          // 모든 워커의 진행률이 여기로 통합됨
          // 워커가 일하고 있으므로 시간 제한을 처음부터 다시 잼
          // (오래 걸리는 것과 멈춘 것을 가름: 수백 GB의 해시는 몇십 분이 걸림)
          this.pendingRequests.forEach((req) => req.keepAlive());
          const worked = this.pendingRequests.get(targetId);
          if (worked) {
            worked.stats = stats;
            this.emitProgress();
          }
          break;

        case 'SUCCESS':
          // 모든 워커의 성공 결과가 여기로 통합됨
          const req = this.pendingRequests.get(targetId);
          if (!req) break; // Request not found (timed out), ignore result

          // EXIF 썸네일 처리는 taskType으로 구분 (isProcessing 유지를 위해 매니저에서 수행)
          if (
            req.taskType === 'PROCESS_ANALYSIS' &&
            data &&
            typeof data === 'object' &&
            'mimeType' in data &&
            String(data.mimeType).startsWith('image/')
          ) {
            this.handleThumbnail(targetId, req, data, stats);
          } else {
            this.resolveRequest(targetId, req, data, stats);
          }
          break;

        case 'ERROR':
          // 모든 워커의 에러가 여기로 통합됨
          const errReq = this.pendingRequests.get(targetId);

          // 요청 ID가 없는 전역 오류도 알림
          if (!errReq?.quiet)
            this.events.emit('ERROR', { code: errorCode || 'WORKER_ERROR' });

          if (errReq) {
            errReq.reject(new Error(errorCode || 'Unknown error'));
            this.pendingRequests.delete(targetId);
            this.syncProcessing();
          }
          break;
      }
    };

    // 2️⃣ 치명적 에러 리스너 (onmessage 바깥에 위치)
    // worker.onerror: 워커 스크립트 로딩/초기화 에러 처리
    // HASH_ERROR, SEARCH_ERROR 등의 로직상 에러는 메시지로 옴
    // 하지만 워커 파일이 404이거나 문법 에러가 있으면, self.addEventListener가 실행되기 전에
    // 워커가 뻗어버리므로 메시지가 오지 않고 worker.onerror만 발생함
    this.worker.onerror = (event: ErrorEvent) => {
      console.error('[WorkerManager] Critical Worker Error:', event.message);

      // 대기 중인 모든 요청을 에러 처리
      this.rejectAll(`WORKER_ERROR: ${event.message}`);

      // 컴포넌트에 에러 전파
      this.events.emit('ERROR', {
        code: 'WORKER_ERROR',
      });
    };
  }

  /**
   * 헬퍼: 요청을 즉시 resolve 처리
   */
  private resolveRequest(
    id: string,
    req: {
      resolve: (value: ExecuteResponse<unknown>) => void;
    },
    data: unknown,
    stats?: WorkerStats
  ) {
    req.resolve({ data, stats });
    this.pendingRequests.delete(id);
    this.syncProcessing();
  }

  /**
   * 헬퍼: EXIF 썸네일 생성 후 resolve 처리
   */
  private handleThumbnail(
    id: string,
    req: {
      resolve: (value: ExecuteResponse<unknown>) => void;
      taskType: keyof TaskMap;
      file?: File;
    },
    data: unknown,
    stats?: WorkerStats
  ) {
    // 타입 가드를 통해 안전하게 속성 접근
    if (
      typeof data === 'object' &&
      data !== null &&
      'exifInfo' in data &&
      'mimeType' in data
    ) {
      const typedData = data as Record<string, any>;
      // 썸네일 처리 (이미지 타입만 메인 스레드에서 생성)
      if (typedData.exifInfo && !typedData.exifInfo.thumbnail && req.file) {
        // 동적 import로 썸네일 생성 함수 로드
        Promise.all([import('@/utils/thumbnail'), import('@/utils/pictures')])
          .then(async ([{ generateThumbnailInMainThread }, pictures]) => {
            const made = await generateThumbnailInMainThread(
              req.file!,
              typedData.mimeType
            );
            return [made, made && (await pictures.pictureFault(req.file!))];
          })
          .then(([generatedThumbnail, fault]) => {
            if (generatedThumbnail) {
              typedData.exifInfo.thumbnail = generatedThumbnail;
              typedData.exifInfo.thumbnailMade = true;
              typedData.exifInfo.thumbnailFault = fault;
            }
            this.resolveRequest(id, req, typedData, stats);
          })
          .catch((err) => {
            console.error('[WorkerManager] Thumbnail generation failed:', err);
            // 썸네일 생성 실패해도 EXIF 결과는 반환
            this.resolveRequest(id, req, data, stats);
          });
      } else {
        // 썸네일 생성이 필요 없는 경우
        this.resolveRequest(id, req, data, stats);
      }
    } else {
      // data가 예상 형식이 아니면 그냥 반환
      this.resolveRequest(id, req, data, stats);
    }
  }

  // 파일 크기 기반 동적 타임아웃 계산
  // 공식: Timeout = Base Time + (File Size (MB) / Min Speed (MB/s)) × Safety Factor
  // (최대값: 20분)
  private calculateDynamicTimeout(
    taskType: string,
    fileSizeBytes?: number
  ): number {
    // 엔진 로드는 네트워크 다운로드(수~수십 MB) 시간이 포함되므로 넉넉하게
    // (짧으면 저속 회선에서 타임아웃 → 워커 부활 → 엔진 재로드가 반복됨)
    if (['LOAD_ENGINE', 'YARA_COMPILE'].includes(taskType)) {
      return 300000; // 5분
    }

    // 디스크 이미지: 이미지 크기와 상관없이 필요한 부분만 읽음
    // (처음 열 때는 엔진 다운로드가 포함되고, NTFS는 처음 폴더를 읽을 때 지워진 파일을 찾느라 MFT 전체를 훑음)
    if (['DISK_OPEN', 'DISK_LIST', 'DISK_SCAN'].includes(taskType))
      return 300000; // 5분
    // 나머지는 금방 끝나지만 앞에 줄 선 폴더 읽기(5분)를 기다릴 수 있음
    if (taskType.startsWith('DISK_')) return 600000; // 10분

    // 파열 크기가 없으면 기본값 사용
    if (!fileSizeBytes || fileSizeBytes <= 0) {
      return 30000; // 기본 대기 시간: 30초
    }

    const fileSizeMB = fileSizeBytes / (1024 * 1024);

    // 작업 타입별 기본값
    // Base Time: 워커 초기화 및 메시지 왕복 비용
    // Min Speed: 저사양 기기에서도 나올 법한 최소 속도
    const config: Record<string, { baseTime: number; minSpeed: number }> = {
      PROCESS_HASH: {
        baseTime: 30000, // 30초
        minSpeed: 5, // MB/s (SHA256)
      },
      PROCESS_ANALYSIS: {
        baseTime: 30000, // 30초
        minSpeed: 10, // MB/s (메모리 I/O)
      },
      // 규칙이 수천 개면 1초에 1MB 남짓
      YARA_SCAN: { baseTime: 60000, minSpeed: 0.5 },
      SEARCH: {
        baseTime: 30000, // 30초
        minSpeed: 10, // MB/s
      },
    };

    const { baseTime, minSpeed } = config[taskType] ?? {
      baseTime: 30000,
      minSpeed: 10,
    };

    // 안전 계수: 2배 (예상치 못한 렉이나 백그라운드 작업 고려)
    const SAFETY_FACTOR = 2;
    // 최대 제한: 20분
    const MAX_TIMEOUT = 20 * 60 * 1000; // 1200000ms

    const calculatedTimeout =
      baseTime + (fileSizeMB / minSpeed) * SAFETY_FACTOR * 1000;

    // 최대값으로 제한
    const finalTimeout = Math.min(calculatedTimeout, MAX_TIMEOUT);

    if (process.env.NODE_ENV === 'development') {
      console.log(
        `[WorkerManager] Task: ${taskType}, File: ${fileSizeMB.toFixed(2)}MB, Timeout: ${(finalTimeout / 1000).toFixed(1)}s`
      );
    }

    return Math.round(finalTimeout);
  }

  /** 끝낸 뒤에는 일을 받지 않음 (받으면 답이 없어 시간 제한까지 파일을 붙들고, 워커를 새로 띄움) */
  private terminated = false;

  // 최종 응답 타입은 ExecuteResponse<TaskMap[K]['res']>
  public async execute<K extends keyof TaskMap>(
    type: K,
    payload: TaskMap[K]['req'],
    /** 오류를 알림으로 띄우지 않음 (부른 쪽이 모아서 알릴 때) */
    { quiet }: { quiet?: boolean } = {}
  ): Promise<ExecuteResponse<TaskMap[K]['res']>> {
    if (this.terminated) throw new Error('WORKER_TERMINATED');
    const id = generateUUID();

    // 타입별 타임아웃 토스트 코드 매핑
    const timeoutCodeMap: Record<string, string> = {
      PROCESS_HASH: 'HASH_TIMEOUT',
      PROCESS_ANALYSIS: 'ANALYSIS_TIMEOUT',
      SEARCH: 'SEARCH_TIMEOUT',
      YARA_COMPILE: 'ENGINE_LOAD_FAILED',
      YARA_SCAN: 'YARA_TIMEOUT',
      LOAD_ENGINE: 'ENGINE_LOAD_FAILED',
      DISK_OPEN: 'DISK_OPEN_FAILED',
      DISK_LIST: 'DISK_LIST_FAILED',
      DISK_SCAN: 'DISK_SCAN_FAILED',
      DISK_QUERY: 'DISK_SCAN_FAILED',
      DISK_EXTENTS: 'DISK_READ_FAILED',
      DISK_READ: 'DISK_READ_FAILED',
      DISK_HASH: 'DISK_READ_FAILED',
      DISK_FIND: 'DISK_READ_FAILED',
      DISK_LOCATE: 'DISK_READ_FAILED',
      DISK_PEEK: 'DISK_READ_FAILED',
      DISK_LOST: 'DISK_READ_FAILED',
      DISK_UNLOCK: 'DISK_READ_FAILED',
    };

    const timeoutCode = timeoutCodeMap[type] ?? 'TIMEOUT';

    // 📏 파일 크기 기반 동적 타임아웃 계산
    const fileSizeBytes =
      'file' in payload && payload.file instanceof File
        ? payload.file.size
        : undefined;
    const timeoutMs = this.calculateDynamicTimeout(type, fileSizeBytes);

    return new Promise((resolve, reject) => {
      // 타임아웃 설정 (워커에 취소 신호 전송 + 에러 반환)
      const expire = () => {
        // 워커가 멈췄으므로 끝내고 새로 띄움
        this.respawnWorker();

        // 주요 리소스 정리
        this.pendingRequests.delete(id);

        // 죽은 워커에 남아있던 다른 요청도 정리 (방치 시 나중에 각자 타임아웃되며 새 워커까지 재시작함)
        this.rejectAll('WORKER_RESTARTED');

        // 글로벌 ERROR 이벤트 발행 (WorkerContext가 구독하여 진행률 UI 비움)
        if (!quiet) this.events.emit('ERROR', { code: timeoutCode });

        // Promise reject (컴포넌트 로딩 상태 해제용)
        reject(new Error(timeoutCode));
      };
      let timeoutId = setTimeout(expire, timeoutMs);

      this.pendingRequests.set(id, {
        resolve: (value) => {
          clearTimeout(timeoutId);
          resolve(value as ExecuteResponse<TaskMap[K]['res']>);
        },
        reject: (error) => {
          clearTimeout(timeoutId);
          reject(error);
        },
        keepAlive: () => {
          clearTimeout(timeoutId);
          timeoutId = setTimeout(expire, timeoutMs);
        },
        taskType: type,
        message: { type, id, ...payload },
        quiet,
        // PROCESS_ANALYSIS인 경우 file 저장 (HEIC/HEIF 썸네일 생성용)
        file:
          'file' in payload && payload.file instanceof File
            ? payload.file
            : undefined,
      });
      this.syncProcessing();
      this.worker.postMessage(this.pendingRequests.get(id)!.message);
    });
  }

  /**
   * 진행 중인 작업을 바로 그만둠 (계산 중에는 워커를 끝내는 수밖에 없음)
   * mine: 그만둘 요청만 고름, 나머지는 새 워커에서 처음부터 다시 함
   */
  public cancel(
    errorCode: string = 'USER_CANCELLED',
    mine: (payload: object) => boolean = () => true
  ): void {
    const stopped = [...this.pendingRequests].filter(([, req]) =>
      mine(req.message)
    );
    if (stopped.length === 0) return;

    for (const [id, req] of stopped) {
      this.pendingRequests.delete(id);
      req.reject(new Error(errorCode));
    }
    // 남은 요청은 처음부터 다시 함
    this.pendingRequests.forEach((req) => (req.stats = undefined));
    this.syncProcessing();
    this.respawnWorker();
    this.pendingRequests.forEach((req) => {
      req.keepAlive();
      this.worker.postMessage(req.message);
    });
    this.events.emit('ERROR', { code: errorCode });
  }

  public terminate() {
    this.terminated = true;
    // 대기 중인 모든 요청을 에러 처리
    this.rejectAll('WORKER_TERMINATED');

    // 워커 종료 및 정리
    this.worker.terminate();
    this.events.all.clear();
  }
}
