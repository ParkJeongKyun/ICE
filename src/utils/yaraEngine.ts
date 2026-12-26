import { WorkerManager } from '@/utils/WorkerManager';
import type { YaraSource } from '@/types/yara';

/** 파일을 통째로 메모리에 올려 검사하므로 이보다 큰 파일은 검사하지 않음 */
export const YARA_LIMIT = 256 * 1024 * 1024;

type Manager = Pick<WorkerManager, 'execute' | 'restart' | 'terminate'>;
const newManager = () =>
  new WorkerManager(
    () => new Worker(new URL('../workers/yara.worker.ts', import.meta.url))
  );

/** YARA 엔진 하나 (워커 하나): 시간 제한을 넘겨 워커가 다시 시작되면 규칙을 다시 준비함 */
export class YaraEngine {
  /** 앞의 일이 끝나야 다음 일을 보냄 (시간 제한이 기다리는 동안 흐르지 않게) */
  private tail: Promise<unknown> = Promise.resolve();
  /** 그만두면 바뀜: 기다리던 일도 하지 않게 */
  private turn = 0;

  constructor(
    private sources: YaraSource[],
    private manager: Manager = newManager()
  ) {}

  private queue<T>(job: () => Promise<T>) {
    const { turn } = this;
    const result = this.tail.then(() => {
      if (turn !== this.turn) throw new Error('YARA_CANCELLED');
      return job();
    });
    this.tail = result.catch(() => {});
    return result;
  }

  /** 규칙을 준비하고, 파일마다 잘못된 이유 (괜찮으면 null) */
  compile() {
    return this.queue(() => this.prepare());
  }

  private async prepare() {
    const { data } = await this.manager.execute(
      'YARA_COMPILE',
      { sources: this.sources },
      { quiet: true }
    );
    return data.errors;
  }

  async scan(file: File) {
    if (file.size > YARA_LIMIT) throw new Error('YARA_TOO_LARGE');
    const run = async () =>
      (await this.manager.execute('YARA_SCAN', { file }, { quiet: true })).data
        .matches;
    return this.queue(async () => {
      try {
        return await run();
      } catch (error) {
        if ((error as Error).message !== 'YARA_NO_RULES') throw error;
        await this.prepare();
        return run();
      }
    });
  }

  /** 검사를 그만둠 (규칙은 다음에 검사할 때 다시 준비) */
  cancel() {
    this.turn++;
    this.manager.restart('YARA_CANCELLED');
  }

  close() {
    this.turn++;
    this.manager.terminate();
  }
}

/** 이미지 안의 파일을 함께 검사할 엔진 수 (화면이 버벅이지 않게 코어를 남김) */
export const yaraWorkers = () =>
  Math.max(
    1,
    Math.min(4, Math.floor((navigator.hardwareConcurrency || 2) / 2))
  );
