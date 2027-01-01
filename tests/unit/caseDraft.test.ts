// @vitest-environment jsdom
import { IDBFactory, IDBObjectStore, IDBOpenDBRequest } from 'fake-indexeddb';
import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Bookmark } from '@/utils/bookmarks';

type Drafts = typeof import('@/utils/caseDraft');

const info = { name: '사건 1', author: '', memo: '메모' };
const none = { name: '', author: '', memo: '' };
const bookmark: Bookmark = {
  id: 'b1',
  note: '중요',
  added: '2026-01-01T00:00:00.000Z',
  file: { name: 'a.txt', size: 10 },
  times: {},
};

describe('브라우저에 저장한 메모·북마크', () => {
  /** 다른 탭이 쓰고 있는 것 */
  let held: string[];
  let d: Drafts;
  /** 페이지를 새로 연 것처럼 */
  const reopen = async () => {
    vi.resetModules();
    d = await import('@/utils/caseDraft');
  };
  const memoOf = async (key: string) => {
    const draft = await d.readDraft(key);
    return draft && JSON.parse(draft.text).case.memo;
  };
  beforeEach(async () => {
    held = [];
    localStorage.clear();
    vi.stubGlobal('indexedDB', new IDBFactory());
    vi.stubGlobal('navigator', {
      locks: {
        request: async (
          key: string,
          _options: object,
          run: (lock: object | null) => boolean
        ) => run(held.includes(key) ? null : {}),
      },
    });
    await reopen();
  });

  it('남은 것을 최근 것부터, 이 페이지와 다른 탭이 쓰는 것과 망가진 것은 빼고', async () => {
    const keys = Array.from({ length: 4 }, d.newDraftKey);
    const [old, recent, mine, other] = keys;
    const now = vi.spyOn(Date, 'now');
    for (const [i, key] of keys.entries()) {
      now.mockReturnValue(1000 + i);
      expect(await d.writeDraft(key, [bookmark], info, i > 0)).toBe(true);
    }
    localStorage.setItem(d.newDraftKey(), '{망가짐');
    localStorage.setItem('ice_user_config', '{}');
    held = [other];
    await reopen();
    expect(await d.leftoverDrafts(mine)).toEqual([
      { key: recent, at: 1001, name: '사건 1', bookmarks: 1, memo: true },
      { key: old, at: 1000, name: '사건 1', bookmarks: 1, memo: true },
    ]);
    expect((await d.readDraft(old))?.dirty).toBe(false);
    expect((await d.readDraft(recent))?.dirty).toBe(true);
    await d.removeAllDrafts();
    expect(Object.keys(localStorage)).toEqual(['ice_user_config']);
    expect(await d.leftoverDrafts('')).toEqual([]);
  });

  it('localStorage에만 저장하던 때의 것도 이어서, 다시 저장하면 한 곳에만', async () => {
    const key = d.newDraftKey();
    // 다른 컴퓨터 시계로 저장해 지금보다 앞선 시각이어도
    const at = Date.now() + 86_400_000;
    d.leaveDraft(key, [bookmark], info, true);
    const text = JSON.parse(localStorage.getItem(key)!);
    localStorage.setItem(key, JSON.stringify({ ...text, at }));
    expect(await d.leftoverDrafts('')).toMatchObject([{ key, at }]);
    expect(await memoOf(key)).toBe('메모');
    await d.writeDraft(key, [bookmark], { ...info, memo: '더 씀' }, true);
    expect(localStorage).toHaveLength(0);
    await reopen();
    expect(await memoOf(key)).toBe('더 씀');
  });

  it('떠나며 남긴 것이 더 새것이면 그것을, 뒤늦게 끝난 저장이 지우지 않음', async () => {
    const key = d.newDraftKey();
    const writing = d.writeDraft(key, [], info, true);
    d.leaveDraft(key, [], { ...info, memo: '마지막' }, true);
    await writing;
    await reopen();
    expect(await memoOf(key)).toBe('마지막');
  });

  it('비우고 떠났으면 앞서 저장한 것이 되살아나지 않음', async () => {
    const key = d.newDraftKey();
    await d.writeDraft(key, [], info, true);
    d.leaveDraft(key, [], none, true);
    await reopen();
    expect(await d.leftoverDrafts('')).toEqual([]);
    expect(await d.readDraft(key)).toBeNull();
    expect(localStorage).toHaveLength(0);
  });

  it('지우다 닫혀도 되살아나지 않고, 지우는 동안 새로 적고 떠난 것은 남음', async () => {
    const key = d.newDraftKey();
    await d.writeDraft(key, [], info, true);
    const real = IDBObjectStore.prototype.delete;
    const stuck = vi
      .spyOn(IDBObjectStore.prototype, 'delete')
      .mockImplementation(() => new IDBOpenDBRequest() as never);
    void d.removeDraft(key);
    expect(await d.readDraft(key).then((x) => x && memoOf(key))).toBe('');
    stuck.mockImplementation(real);
    const removing = d.removeDraft(key);
    d.leaveDraft(key, [], { ...info, memo: '새로 씀' }, true);
    await removing;
    await reopen();
    expect(await memoOf(key)).toBe('새로 씀');
  });

  it('읽지 못한 항목만 있는 것은 빈 것으로 보고 지우지 않음', async () => {
    const key = d.newDraftKey();
    d.leaveDraft(key, [{ id: 1 } as never], none, true);
    expect(await d.leftoverDrafts('')).toHaveLength(1);
    expect(await d.readDraft(key)).not.toBeNull();
  });

  it('IndexedDB에 저장하지 못하면 localStorage에, 둘 다 안 되면 앞의 것을 두고 알림', async () => {
    const key = d.newDraftKey();
    await d.writeDraft(key, [], info, true);
    const fail = () => {
      throw new DOMException('full', 'QuotaExceededError');
    };
    vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(fail);
    expect(await d.writeDraft(key, [], { ...info, memo: '둘째' }, true)).toBe(
      true
    );
    expect(await memoOf(key)).toBe('둘째');
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(fail);
    expect(await d.writeDraft(key, [], { ...info, memo: '셋째' }, true)).toBe(
      false
    );
    expect(await memoOf(key)).toBe('둘째');
  });

  it('IndexedDB를 쓸 수 없거나 답이 없어도 저장하고 지움', async () => {
    const never = { open: () => new IDBOpenDBRequest() };
    for (const broken of [undefined, never]) {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
      vi.stubGlobal('indexedDB', broken);
      await reopen();
      /** 답을 기다리는 시간을 건너뜀 */
      const skip = async <T>(job: Promise<T>) => {
        await vi.advanceTimersByTimeAsync(60_000);
        return job;
      };
      const key = d.newDraftKey();
      expect(await skip(d.writeDraft(key, [], info, true))).toBe(true);
      expect(await skip(memoOf(key))).toBe('메모');
      expect(await skip(d.leftoverDrafts(''))).toHaveLength(1);
      expect(await skip(d.removeDraft(key))).toBe(true);
      expect(await skip(d.leftoverDrafts(''))).toEqual([]);
      await skip(d.removeAllDrafts());
      vi.useRealTimers();
    }
  });
});
