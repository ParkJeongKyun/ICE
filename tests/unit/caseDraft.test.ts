// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Bookmark } from '@/utils/bookmarks';
import {
  leftoverDrafts,
  newDraftKey,
  readDraft,
  removeAllDrafts,
  writeDraft,
} from '@/utils/caseDraft';

const info = { name: '사건 1', author: '', memo: '메모' };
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
  beforeEach(() => {
    held = [];
    localStorage.clear();
    vi.stubGlobal('navigator', {
      locks: {
        request: async (
          key: string,
          _options: object,
          run: (lock: object | null) => boolean
        ) => run(held.includes(key) ? null : {}),
      },
    });
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('남은 것을 최근 것부터, 이 페이지와 다른 탭이 쓰는 것과 망가진 것은 빼고', async () => {
    const [old, recent, mine, other] = Array.from({ length: 4 }, newDraftKey);
    const now = vi.spyOn(Date, 'now');
    for (const [i, key] of [old, recent, mine, other].entries()) {
      now.mockReturnValue(1000 + i);
      expect(writeDraft(key, [bookmark], info, i > 0)).toBe(true);
    }
    localStorage.setItem(newDraftKey(), '{망가짐');
    localStorage.setItem('ice_user_config', '{}');
    held = [other];
    expect(await leftoverDrafts(mine)).toEqual([
      { key: recent, at: 1001, name: '사건 1', bookmarks: 1, memo: true },
      { key: old, at: 1000, name: '사건 1', bookmarks: 1, memo: true },
    ]);
    expect(readDraft(old)?.dirty).toBe(false);
    expect(readDraft(recent)?.dirty).toBe(true);
    removeAllDrafts();
    expect(Object.keys(localStorage)).toEqual(['ice_user_config']);
  });

  it('자리가 모자라면 저장하지 못했다고 알리고, 앞서 저장한 것은 그대로', () => {
    const key = newDraftKey();
    writeDraft(key, [], info, true);
    const before = localStorage.getItem(key);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    expect(writeDraft(key, [bookmark], info, true)).toBe(false);
    expect(localStorage.getItem(key)).toBe(before);
  });
});
