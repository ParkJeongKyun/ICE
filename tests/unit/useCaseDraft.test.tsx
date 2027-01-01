// @vitest-environment jsdom
/** 메모의 자동 저장: 저장이 끝나기 전에 설정을 바꾸거나, 브라우저가 저장을 막았을 때 */
import { act, renderHook, waitFor } from '@testing-library/react';
import { IDBFactory, IDBObjectStore } from 'fake-indexeddb';
import 'fake-indexeddb/auto';
import { beforeEach, expect, it, vi } from 'vitest';

const config = vi.hoisted(() => ({ notes: { autoSave: true } }));
vi.mock('@/contexts/ConfigContext/ConfigContext', () => ({
  useConfig: () => ({ config }),
}));

const none: never[] = [];
const memoOf = (memo: string) => ({ name: '', author: '', memo });
let drafts: typeof import('@/utils/caseDraft');
let start: (memo: string) => {
  result: { current: { stored: boolean } };
  rerender: (props: { info: ReturnType<typeof memoOf> }) => void;
};
beforeEach(async () => {
  config.notes.autoSave = true;
  localStorage.clear();
  vi.stubGlobal('indexedDB', new IDBFactory());
  vi.resetModules();
  drafts = await import('@/utils/caseDraft');
  const { useCaseDraft } = await import('@/hooks/useCaseDraft');
  start = (memo) =>
    renderHook(({ info }) => useCaseDraft(none, info, true), {
      initialProps: { info: memoOf(memo) },
    });
});
const names = async () => (await drafts.leftoverDrafts('')).length;

/** 저장이 끝나는 것을 늦춤 (돌려준 함수로 이어 감) */
function holdPut() {
  const real = IDBObjectStore.prototype.put;
  let go = () => {};
  const started = vi.fn();
  vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementationOnce(function (
    this: IDBObjectStore,
    ...args
  ) {
    started();
    const request = real.apply(this, args);
    // 트랜잭션이 끝나지 않게 계속 물음
    let open = true;
    go = () => (open = false);
    const again = () => {
      if (open) this.get('x').onsuccess = again;
    };
    again();
    return request;
  });
  return { started, go: () => go() };
}

it('저장하는 도중에 껐다 켜도, 저장되었다고 하는 동안은 정말 저장되어 있음', async () => {
  const put = holdPut();
  const { result, rerender } = start('메모');
  const info = memoOf('메모');
  rerender({ info });
  await waitFor(() => expect(put.started).toHaveBeenCalled());
  config.notes.autoSave = false;
  rerender({ info });
  config.notes.autoSave = true;
  rerender({ info });
  put.go();
  await waitFor(async () => expect(await names()).toBe(1), { timeout: 3000 });
  expect(result.current.stored).toBe(true);
});

it('저장하는 도중에 끄면 어디에도 남지 않음', async () => {
  const put = holdPut();
  const { rerender } = start('비밀');
  const info = memoOf('비밀');
  rerender({ info });
  await waitFor(() => expect(put.started).toHaveBeenCalled());
  config.notes.autoSave = false;
  rerender({ info });
  put.go();
  await act(() => new Promise((done) => setTimeout(done, 600)));
  expect(await names()).toBe(0);
  expect(localStorage).toHaveLength(0);
});

it('사이트 데이터를 막아 탭끼리 알릴 수 없어도 앱은 그대로', async () => {
  vi.stubGlobal(
    'BroadcastChannel',
    class {
      constructor() {
        throw new DOMException('denied', 'SecurityError');
      }
    }
  );
  start('메모');
  await waitFor(async () => expect(await names()).toBe(1), { timeout: 3000 });
});
