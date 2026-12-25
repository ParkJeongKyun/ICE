// @vitest-environment jsdom
/** 메모·북마크의 상태: 다시 확인한 결과와 사건 이름, 알림을 꺼도 남는 주의 */
import { act, renderHook } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactNode } from 'react';
import { beforeEach, expect, it, vi } from 'vitest';
import ko from '@/locales/ko/translation.json';
import messages from '@/locales/ko/messages/messages.json';

const now = vi.hoisted(() => ({ sha256: 'b'.repeat(64) }));
vi.mock('@/contexts/TabDataContext/TabDataContext', () => ({
  useTab: () => ({ tabData: {}, activeKey: '' }),
}));
vi.mock('@/contexts/DiskContext/DiskContext', () => ({
  useDisk: () => ({ images: [] }),
}));
vi.mock('@/contexts/WorkerContext/WorkerContext', () => {
  const hashManager = {
    execute: async () => ({
      data: { hashes: { md5: 'b'.repeat(32), sha256: now.sha256 } },
    }),
  };
  return { useWorker: () => ({ hashManager }) };
});

import {
  BookmarkProvider,
  useBookmarks,
} from '@/contexts/BookmarkContext/BookmarkContext';
import { ConfigProvider } from '@/contexts/ConfigContext/ConfigContext';
import {
  MessageProvider,
  useMessage,
} from '@/contexts/MessageContext/MessageContext';
import eventBus from '@/types/eventBus';
import {
  parseBookmarks,
  serializeBookmarks,
  type Bookmark,
} from '@/utils/bookmarks';

const wrapper = ({ children }: { children: ReactNode }) => (
  <ConfigProvider>
    <NextIntlClientProvider
      locale="ko"
      messages={{ ...ko, messages } as never}
      timeZone="UTC"
    >
      <MessageProvider>
        <BookmarkProvider>{children}</BookmarkProvider>
      </MessageProvider>
    </NextIntlClientProvider>
  </ConfigProvider>
);
const start = () =>
  renderHook(() => ({ ...useBookmarks(), ...useMessage() }), { wrapper })
    .result;
const bookmark = (id: string, sha256?: string): Bookmark => ({
  id,
  note: '',
  added: '2026-01-01T00:00:00.000Z',
  file: { name: `${id}.bin`, size: 1, type: '' },
  times: {},
  ...(sha256 && { hashes: { md5: 'a'.repeat(32), sha256 } }),
});
const file = (id: string, name: string, author: string, memo = '') =>
  serializeBookmarks([bookmark(id)], { name, author, memo });

beforeEach(() => localStorage.clear());

it('다시 확인한 해시가 다르면 다르다고 남고, 저장했다 불러와도 남음, 같으면 풀림', async () => {
  const r = start();
  const info = { name: '', author: '', memo: '' };
  act(() => {
    r.current.load(serializeBookmarks([bookmark('x', 'a'.repeat(64))], info));
  });
  const recheck = () =>
    act(() => r.current.hash(r.current.bookmarks[0], new File(['x'], 'x.bin')));
  await recheck();
  expect(r.current.bookmarks[0]).toMatchObject({
    changed: true,
    hashes: { sha256: 'a'.repeat(64), imported: true },
  });
  const saved = serializeBookmarks(r.current.bookmarks, info);
  expect(parseBookmarks(saved).bookmarks[0].changed).toBe(true);

  now.sha256 = 'a'.repeat(64);
  await recheck();
  expect(r.current.bookmarks[0].changed).toBeUndefined();
  expect(r.current.bookmarks[0].hashes?.imported).toBeUndefined();
});

it('앞 사건을 다 지우고 불러오면 새 사건의 이름, 내용이 있으면 지금 이름을 두고 알려 줌', () => {
  const r = start();
  act(() => void r.current.load(file('a', '사건 A', '김')));
  act(() => r.current.remove('a'));
  act(() => void r.current.load(file('b', '사건 B', '이')));
  expect(r.current.info).toMatchObject({ name: '사건 B', author: '이' });

  let result: ReturnType<typeof r.current.load>;
  act(() => {
    result = r.current.load(file('c', '사건 C', '이'));
  });
  expect(r.current.info.name).toBe('사건 B');
  expect(result!.unused).toBe('사건 C');
});

it('알림을 꺼도 주의와 불러온 결과는 보이고, 그 밖의 것은 안 보임', () => {
  localStorage.setItem(
    'ice_user_config',
    JSON.stringify({ notifications: { enabled: false } })
  );
  const r = start();
  const codes = [
    'BOOKMARK_CHANGED',
    'DISK_FILE_TRUNCATED',
    'BOOKMARKS_LOADED',
    'COPY_SUCCESS',
  ];
  codes.forEach((code) => act(() => eventBus.emit('toast', { code })));
  expect(r.current.messageHistory.map((m) => m.code)).toEqual(
    codes.slice(0, 3).reverse()
  );
});
