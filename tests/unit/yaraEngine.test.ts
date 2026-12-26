import { describe, expect, it } from 'vitest';
import { YaraEngine } from '@/utils/yaraEngine';

/** 손으로 끝내는 워커 */
function fakeManager() {
  const sent: {
    type: string;
    finish: () => void;
    fail: (m: string) => void;
  }[] = [];
  return {
    sent,
    execute: (type: string) =>
      new Promise((resolve, reject) => {
        sent.push({
          type,
          finish: () => resolve({ data: { errors: [null], matches: [] } }),
          fail: (m) => reject(new Error(m)),
        });
      }),
    restart(message: string) {
      sent.at(-1)?.fail(message);
    },
    terminate() {},
  };
}
const settle = () => new Promise((resolve) => setTimeout(resolve));

describe('YARA 엔진', () => {
  const start = () => {
    const manager = fakeManager();
    return { manager, engine: new YaraEngine([], manager as never) };
  };

  it('앞의 검사가 끝나야 다음 검사를 보냄', async () => {
    const { manager, engine } = start();
    const first = engine.scan(new File(['a'], 'a'));
    const second = engine.scan(new File(['b'], 'b'));
    await settle();
    expect(manager.sent).toHaveLength(1);
    manager.sent[0].fail('YARA_TIMEOUT');
    await expect(first).rejects.toThrow('YARA_TIMEOUT');
    await settle();
    expect(manager.sent).toHaveLength(2);
    manager.sent[1].finish();
    await expect(second).resolves.toEqual([]);
  });

  it('규칙이 사라졌으면 다시 준비하고 검사함', async () => {
    const { manager, engine } = start();
    const scan = engine.scan(new File(['a'], 'a'));
    await settle();
    manager.sent[0].fail('YARA_NO_RULES');
    await settle();
    manager.sent[1].finish();
    await settle();
    manager.sent[2].finish();
    await expect(scan).resolves.toEqual([]);
    expect(manager.sent.map((s) => s.type)).toEqual([
      'YARA_SCAN',
      'YARA_COMPILE',
      'YARA_SCAN',
    ]);
  });

  it('그만두면 기다리던 검사도 보내지 않고, 그 뒤의 검사는 함', async () => {
    const { manager, engine } = start();
    const scans = Promise.allSettled([
      engine.scan(new File(['a'], 'a')),
      engine.scan(new File(['b'], 'b')),
    ]);
    await settle();
    engine.cancel();
    const after = engine.scan(new File(['c'], 'c'));
    expect((await scans).map((s) => s.status)).toEqual([
      'rejected',
      'rejected',
    ]);
    await settle();
    expect(manager.sent).toHaveLength(2);
    manager.sent[1].finish();
    await expect(after).resolves.toEqual([]);
  });
});
