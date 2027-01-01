'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  outermostOf,
  useDisk,
  type DiskImage,
} from '@/contexts/DiskContext/DiskContext';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import { useCaseDraft } from '@/hooks/useCaseDraft';
import { useLeaveGuard } from '@/hooks/useLeaveGuard';
import { useWorker } from '@/contexts/WorkerContext/WorkerContext';
import eventBus from '@/types/eventBus';
import {
  AUTO_HASH_BYTES,
  PREVIEW_BYTES,
  bookmarkKey,
  createBookmark,
  findBookmarkImages,
  findBookmarkTab,
  isBookmarkFile,
  isBookmarkEntry,
  mergeMemo,
  parseBookmarks,
  sameBytes,
  serializeBookmarks,
  type Bookmark,
  type BookmarkLink,
  type CaseInfo,
} from '@/utils/bookmarks';
import { hasCase, type CaseDraft } from '@/utils/caseDraft';
import { parentPath } from '@/utils/diskImage';
import { readBytes } from '@/utils/webMcp';
import type { TabKey } from '@/types';

interface LoadResult {
  count: number;
  same: number;
  skipped: number;
  memo: boolean;
  /** 지금 것과 달라 넣지 않은 사건 이름·작성자 */
  unused: string;
  /** 파일의 것으로 바뀐, 적어 두었던 사건 이름·작성자 */
  replaced: string;
}

interface BookmarkContextType {
  bookmarks: Bookmark[];
  /** 보고서에 적을 사건 이름, 작성자, 메모 */
  info: CaseInfo;
  setInfo: (part: Partial<CaseInfo>) => void;
  /** 메모창이 열려 있는지 */
  memoOpen: boolean;
  setMemoOpen: (open: boolean) => void;
  /** 파일로 저장하지 않은 북마크나 메모가 있는지 */
  unsaved: boolean;
  /** 바뀐 것이 이 브라우저에 저장되는지 (꺼졌거나 저장하지 못하면 거짓) */
  stored: boolean;
  /** 지난번에 이 브라우저에 남은 작업들 */
  leftovers: CaseDraft[];
  hideLeftovers: () => void;
  removeLeftover: (key: string) => void;
  /** 남은 작업으로 바꿔 엶, 보던 것은 남은 작업으로 (할 수 없으면 null) */
  resume: (key: string) => Promise<LoadResult | null>;
  /** 해시를 계산하는 중인 북마크 */
  hashing: ReadonlySet<string>;
  /** 지금 탭(주면 그 탭)의 파일이나 그 범위를 북마크 */
  add: (
    range?: { offset: number; length: number },
    options?: { tab?: TabKey; note?: string }
  ) => Promise<'added' | 'exists' | 'failed'>;
  setNote: (id: string, note: string) => void;
  remove: (id: string) => void;
  /** 북마크한 파일이 열린 탭 (없거나 어느 것인지 알 수 없으면 undefined) */
  tabOf: (b: Bookmark) => TabKey | undefined;
  /**
   * 북마크한 파일을 엶: 열린 탭이면 그 탭, 닫혔으면 탐색기의 이미지에서 다시 엶
   * 이미지나 파일을 찾지 못하거나 이름이 같은 것이 여럿이면 null
   */
  open: (b: Bookmark) => Promise<TabKey | null>;
  /** 누르면 갈 수 있는지: 탭이 있거나, 탐색기에 그 파일·이미지가 있음 */
  canOpen: (b: Bookmark) => boolean;
  /** 이 파일의 해시를 계산해 북마크에 적음 */
  hash: (b: Bookmark, file: File) => Promise<void>;
  cancelHash: (id: string) => void;
  /** 지금 파일의 내용이 북마크할 때와 같은지 (확인하지 못했으면 undefined) */
  check: (b: Bookmark, file: File) => Promise<boolean | undefined>;
  /** 파일로 저장할 내용 (저장한 것으로 치고 나갈 때 묻지 않음) */
  save: () => string;
  /** 저장한 북마크를 더함: 더한 수, 이미 있어 그대로 둔 수, 읽지 못해 뺀 수, 메모를 더했는지 */
  load: (text: string) => LoadResult;
  /** 북마크한 파일이 든 이미지 (탐색기에 없으면 빈 목록) */
  imagesOf: (b: Bookmark) => DiskImage[];
}

const BookmarkContext = createContext<BookmarkContextType | undefined>(
  undefined
);

/**
 * 북마크: 찾은 파일과 바이트 범위를 메모와 함께 모아 보고서로
 * 갑자기 꺼져도 이어서 하도록 이 브라우저에 저장하고 (설정에서 끌 수 있음), 오래 둘 것은 사용자가 파일로 저장
 */
export const BookmarkProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { tabData, activeKey } = useTab();
  const {
    images,
    files,
    showFile,
    listFolder,
    openFile,
    outerOf,
    outerPlaces,
    openPlaces,
    reveal,
  } = useDisk();
  const { hashManager } = useWorker();
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [info, setInfoState] = useState<CaseInfo>({
    name: '',
    author: '',
    memo: '',
  });
  // 이번에 만든 북마크가 어느 탭·이미지의 것인지
  const links = useRef(new Map<string, BookmarkLink>());
  const [hashing, setHashing] = useState<ReadonlySet<string>>(new Set());
  const [dirty, setDirty] = useState(false);
  const [memoOpen, setMemoOpen] = useState(false);
  const latest = useRef(bookmarks);
  latest.current = bookmarks;
  const latestInfo = useRef(info);
  latestInfo.current = info;
  // 해시는 한 파일씩 차례로 (하나를 취소해도 나머지는 이어지게)
  const queue = useRef(Promise.resolve());
  const running = useRef<string | null>(null);
  const cancelled = useRef(new Set<string>());
  // 같은 파일을 여러 번 북마크해도 해시는 한 번만
  const hashes = useRef(
    new WeakMap<File, Promise<NonNullable<Bookmark['hashes']>>>()
  );

  const change = useCallback((next: (list: Bookmark[]) => Bookmark[]) => {
    setBookmarks(next);
    setDirty(true);
  }, []);
  const patch = useCallback(
    (id: string, part: Partial<Bookmark>) =>
      change((list) => list.map((b) => (b.id === id ? { ...b, ...part } : b))),
    [change]
  );

  /** 이미 적었으면 그대로 (저장한 것이 저장 안 한 것이 되지 않게) */
  const markChanged = useCallback(
    (id: string) => {
      if (latest.current.some((b) => b.id === id && !b.changed))
        patch(id, { changed: true });
    },
    [patch]
  );

  const { stored, leftovers, hideLeftovers, switchTo, removeLeftover } =
    useCaseDraft(bookmarks, info, dirty);
  // 브라우저에도 파일로도 저장하지 못한 것이 있으면 페이지를 나갈 때 확인
  const unsaved = dirty && hasCase(bookmarks, info);
  useLeaveGuard(unsaved && !stored);

  const digest = useCallback(
    (file: File) => {
      const known = hashes.current.get(file);
      if (known) return known;
      if (!hashManager) return Promise.reject(new Error('no worker'));
      const pending = hashManager
        .execute('PROCESS_HASH', { file, hashTypes: ['md5', 'sha256'] })
        .then(({ data: { hashes: h } }) => ({
          md5: h.md5!,
          sha256: h.sha256!,
        }));
      hashes.current.set(file, pending);
      // 실패는 WorkerContext가 알림, 다시 부르면 새로 계산
      pending.catch(() => hashes.current.delete(file));
      return pending;
    },
    [hashManager]
  );

  const check = useCallback(
    async (b: Bookmark, file: File) => {
      try {
        if (!(await sameBytes(b, file))) {
          markChanged(b.id);
          return false;
        }
        if (!b.hashes || file.size > AUTO_HASH_BYTES)
          return b.range ? true : undefined;
        const now = await digest(file);
        const same = now.sha256 === b.hashes.sha256.toLowerCase();
        // 다르면 다르다고 남김 (알림은 사라지고 보고서에는 확인하지 않은 것처럼 나오므로)
        if (!same) markChanged(b.id);
        else if (b.hashes.imported || b.changed)
          patch(b.id, { hashes: now, changed: undefined });
        return same;
      } catch {
        return undefined;
      }
    },
    [digest, patch, markChanged]
  );

  const hash = useCallback(
    async (b: Bookmark, file: File) => {
      const { id } = b;
      cancelled.current.delete(id);
      setHashing((prev) => new Set(prev).add(id));
      const job = queue.current.then(async () => {
        if (cancelled.current.has(id)) return;
        running.current = id;
        const differs = () => {
          markChanged(id);
          eventBus.emit('toast', { code: 'BOOKMARK_CHANGED' });
        };
        try {
          // 불러온 북마크: 내용이 바뀐 파일의 해시를 예전 북마크에 적지 않음
          if (!(await sameBytes(b, file))) {
            differs();
            return;
          }
          const result = await digest(file);
          // 불러온 해시와 다르면 덮어쓰지 않고 알림
          if (b.hashes && b.hashes.sha256.toLowerCase() !== result.sha256) {
            differs();
            return;
          }
          // 계산하는 동안 지웠으면 바꿀 것이 없음
          if (latest.current.some((x) => x.id === id))
            patch(id, { hashes: result, changed: undefined });
        } catch {
          // 계산 실패·취소는 WorkerContext가 알림
        } finally {
          running.current = null;
        }
      });
      queue.current = job;
      await job;
      setHashing((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    },
    [digest, patch, markChanged]
  );

  const cancelHash = useCallback(
    (id: string) => {
      cancelled.current.add(id);
      if (running.current === id)
        hashManager?.cancel('HASH_CANCELLED', (p) => 'hashTypes' in p);
    },
    [hashManager]
  );

  const imagesOf = useCallback(
    (b: Bookmark) =>
      findBookmarkImages(b, images, links.current.get(b.id), outerPlaces),
    [images, outerPlaces]
  );
  const tabOf = useCallback(
    (b: Bookmark) =>
      findBookmarkTab(b, tabData, images, links.current.get(b.id), outerPlaces),
    [tabData, images, outerPlaces]
  );

  const add = useCallback(
    async (
      range?: { offset: number; length: number },
      { tab = activeKey, note = '' }: { tab?: TabKey; note?: string } = {}
    ) => {
      const data = tabData[tab];
      if (!data) return 'failed';
      const { file } = data;
      let bytes: Uint8Array = new Uint8Array();
      if (range) {
        try {
          const length = Math.min(range.length, PREVIEW_BYTES);
          bytes = await readBytes(file, range.offset, length);
        } catch {
          // 연 뒤에 파일을 옮기거나 지움
          eventBus.emit('toast', { code: 'BOOKMARK_READ_FAILED' });
          return 'failed';
        }
      }
      // 같은 파일·범위를 두 번 담지 않게 (내용이 달라졌다고 적힌 것은 다시 담을 수 있음)
      const known = latest.current.some(
        (b) =>
          !b.changed &&
          b.range?.offset === range?.offset &&
          b.range?.length === range?.length &&
          tabOf(b) === tab
      );
      if (known) {
        eventBus.emit('toast', { code: 'BOOKMARK_EXISTS' });
        return 'exists';
      }
      const imageKey = data.diskSource?.imageKey;
      const bookmark = {
        ...createBookmark(
          data,
          range && { ...range, bytes },
          images.find((i) => i.key === imageKey)?.info?.size,
          imageKey ? outerPlaces(imageKey) : []
        ),
        note,
      };
      links.current.set(bookmark.id, { tabKey: tab, imageKey });
      change((list) => [...list, bookmark]);
      if (file.size <= AUTO_HASH_BYTES) void hash(bookmark, file);
      return 'added';
    },
    [tabData, activeKey, images, change, hash, tabOf, outerPlaces]
  );

  /** 탭을 닫았어도 탐색기에 남은 일반 파일 (둘 이상이면 어느 것인지 알 수 없음) */
  const listedFile = useCallback(
    (b: Bookmark) => {
      const found = [...files, ...images.map((i) => i.file)].filter((f) =>
        isBookmarkFile(b, f)
      );
      return found.length === 1 ? found[0] : undefined;
    },
    [files, images]
  );
  const canOpen = useCallback(
    (b: Bookmark) =>
      !!tabOf(b) ||
      (b.disk
        ? imagesOf(b).length === 1 ||
          // 안의 이미지를 아직 펼치지 않았어도 바깥 이미지가 있으면 펼쳐서 감
          (!imagesOf(b).length &&
            !!b.disk.within &&
            outermostOf(b.disk.within, images, outerOf).length === 1)
        : !!listedFile(b)),
    [tabOf, imagesOf, listedFile, images, outerOf]
  );
  const open = useCallback(
    async (b: Bookmark) => {
      const tab = tabOf(b);
      if (tab) return tab;
      if (!b.disk) {
        const file = listedFile(b);
        return file ? showFile(file) : null;
      }
      const { disk } = b;
      const found = imagesOf(b);
      const imageKey =
        found.length === 1
          ? found[0].key
          : !found.length && disk.within
            ? await openPlaces(disk.within)
            : null;
      if (!imageKey) return null;
      const at = {
        imageKey,
        partition: disk.partition.index,
      };
      const folder = await listFolder({ ...at, path: parentPath(disk.path) });
      const entry = folder?.find((e) => isBookmarkEntry(b, e));
      if (!entry) return null;
      const place = { ...at, path: entry.path };
      const opened = await openFile(place, entry);
      // 여기서 펼친 이미지는 탐색기에서도 그 자리까지 보이게
      if (opened && !found.length) reveal(place, false);
      return opened;
    },
    [
      tabOf,
      imagesOf,
      listFolder,
      openFile,
      listedFile,
      showFile,
      openPlaces,
      reveal,
    ]
  );

  const setInfo = useCallback((part: Partial<CaseInfo>) => {
    setInfoState((prev) => ({ ...prev, ...part }));
    setDirty(true);
  }, []);
  const setNote = useCallback(
    (id: string, note: string) => patch(id, { note }),
    [patch]
  );
  const remove = useCallback(
    (id: string) => change((list) => list.filter((b) => b.id !== id)),
    [change]
  );
  const save = useCallback(() => {
    setDirty(false);
    return serializeBookmarks(bookmarks, info);
  }, [bookmarks, info]);
  const load = useCallback((text: string) => {
    const file = parseBookmarks(text);
    // 파일을 읽는 동안 바뀐 것까지 지금 값으로
    const bookmarks = latest.current;
    const { memo: written } = latestInfo.current;
    // 이미 있는 북마크와 내용(메모 등)이 다르면 새 항목으로 더함 (어느 쪽도 말없이 버리지 않게)
    const known = new Map(bookmarks.map((b) => [b.id, bookmarkKey(b)]));
    const added: Bookmark[] = [];
    const changed = new Set<string>();
    for (const b of file.bookmarks) {
      const old = known.get(b.id);
      if (old === bookmarkKey(b)) {
        // 다른 사람이 다시 확인해 다르다고 적은 것은 이어받음
        if (b.changed) changed.add(b.id);
        continue;
      }
      const item = old ? { ...b, id: crypto.randomUUID() } : b;
      known.set(item.id, bookmarkKey(item));
      added.push(item);
    }
    setBookmarks((list) => [
      ...list.map((b) => (changed.has(b.id) ? { ...b, changed: true } : b)),
      ...added,
    ]);
    const memo = mergeMemo(written, file.info.memo);
    // 빈 상태에서 그대로 불러온 것은 이미 저장된 내용
    setDirty(
      (prev) => prev || bookmarks.length > 0 || !!written || file.skipped > 0
    );
    // 적은 메모와 북마크가 없으면 파일의 사건으로 (지운 앞 사건의 이름이 남아 있을 수 있음),
    // 있으면 이미 적은 것은 그대로 두고 빈칸만 채움
    const fresh = !bookmarks.length && !written.trim();
    const pick = (key: 'name' | 'author') =>
      (!fresh && latestInfo.current[key]) || file.info[key];
    const next = { name: pick('name'), author: pick('author'), memo };
    const now = latestInfo.current;
    /** 결과에 남지 않은 이름·작성자 */
    const dropped = (from: CaseInfo) =>
      [from.name, from.author]
        .filter(
          (text, i) => text.trim() && text !== [next.name, next.author][i]
        )
        .join(' · ');
    setInfoState(next);
    return {
      count: added.length,
      same: file.bookmarks.length - added.length,
      skipped: file.skipped,
      memo: memo !== written,
      unused: dropped(file.info),
      replaced: dropped(now),
    };
  }, []);

  const resume = useCallback(
    async (key: string) => {
      const next = await switchTo(key, parseBookmarks, (file, unsavedFile) => {
        setBookmarks(file.bookmarks);
        setInfoState(file.info);
        setDirty(unsavedFile);
      });
      return (
        next && {
          count: next.bookmarks.length,
          same: 0,
          skipped: next.skipped,
          memo: !!next.info.memo.trim(),
          unused: '',
          replaced: '',
        }
      );
    },
    [switchTo]
  );

  const value = useMemo(
    () => ({
      bookmarks,
      info,
      setInfo,
      memoOpen,
      setMemoOpen,
      unsaved,
      stored,
      leftovers,
      hideLeftovers,
      removeLeftover,
      resume,
      hashing,
      add,
      setNote,
      remove,
      tabOf,
      open,
      canOpen,
      hash,
      cancelHash,
      check,
      imagesOf,
      save,
      load,
    }),
    [
      bookmarks,
      info,
      setInfo,
      memoOpen,
      unsaved,
      stored,
      leftovers,
      hideLeftovers,
      removeLeftover,
      resume,
      hashing,
      add,
      setNote,
      remove,
      tabOf,
      open,
      canOpen,
      hash,
      cancelHash,
      check,
      imagesOf,
      save,
      load,
    ]
  );
  return (
    <BookmarkContext.Provider value={value}>
      {children}
    </BookmarkContext.Provider>
  );
};

export const useBookmarks = () => {
  const context = useContext(BookmarkContext);
  if (!context)
    throw new Error('useBookmarks must be used within BookmarkProvider');
  return context;
};
