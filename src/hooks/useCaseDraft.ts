import { useCallback, useEffect, useRef, useState } from 'react';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import type { Bookmark, CaseInfo } from '@/utils/bookmarks';
import {
  hasCase,
  holdDraft,
  isDraftKey,
  leftoverDrafts,
  newDraftKey,
  readDraft,
  removeAllDrafts,
  removeDraft,
  summarize,
  writeDraft,
  type CaseDraft,
} from '@/utils/caseDraft';

/** 바뀐 뒤 저장하기까지 (글자마다 저장하지 않게) */
const WAIT_MS = 300;

/** 메모와 북마크를 바뀔 때마다 이 브라우저에 저장하고, 지난번에 남은 것을 알림 (설정에서 끌 수 있음) */
export function useCaseDraft(
  bookmarks: Bookmark[],
  info: CaseInfo,
  dirty: boolean
) {
  const { autoSave } = useConfig().config.notes;
  const [failed, setFailed] = useState(false);
  const [leftovers, setLeftovers] = useState<CaseDraft[]>([]);
  const key = useRef('');
  const timer = useRef<number | null>(null);
  const release = useRef<(() => void) | null>(null);
  const latest = useRef({ bookmarks, info, dirty, autoSave });
  latest.current = { bookmarks, info, dirty, autoSave };

  const flush = useCallback(() => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
    const now = latest.current;
    if (!now.autoSave) return false;
    const empty = !hasCase(now.bookmarks, now.info);
    if (empty) removeDraft(key.current);
    const ok =
      empty || writeDraft(key.current, now.bookmarks, now.info, now.dirty);
    setFailed(!ok);
    return ok;
  }, []);

  useEffect(() => {
    let left = false;
    /** 이 자리를 이 페이지의 것으로 */
    const hold = (id: string) =>
      holdDraft(id).then((free) => {
        if (left || key.current !== id) free?.();
        else release.current = free;
      });
    key.current = newDraftKey();
    void hold(key.current);
    const leave = () => {
      if (timer.current !== null) flush();
    };
    const onStorage = (e: StorageEvent) => {
      if (e.newValue !== null || !isDraftKey(e.key)) return;
      setLeftovers((list) => list.filter((d) => d.key !== e.key));
    };
    window.addEventListener('pagehide', leave);
    document.addEventListener('visibilitychange', leave);
    window.addEventListener('storage', onStorage);
    return () => {
      leave();
      left = true;
      release.current?.();
      window.removeEventListener('pagehide', leave);
      document.removeEventListener('visibilitychange', leave);
      window.removeEventListener('storage', onStorage);
    };
  }, [flush]);

  useEffect(() => {
    timer.current ??= window.setTimeout(flush, WAIT_MS);
  }, [bookmarks, info, dirty, autoSave, flush]);

  useEffect(() => {
    if (!autoSave) {
      // 끄면 저장해 둔 것도 남기지 않음
      removeAllDrafts();
      setLeftovers([]);
      return;
    }
    let active = true;
    void leftoverDrafts(key.current).then((list) => {
      if (active) setLeftovers(list);
    });
    return () => {
      active = false;
    };
  }, [autoSave]);

  const drop = useCallback(
    (id: string) => setLeftovers((list) => list.filter((d) => d.key !== id)),
    []
  );
  return {
    /** 바뀐 것이 이 브라우저에 저장됨 (꺼졌거나 저장하지 못했으면 거짓) */
    stored: autoSave && !failed,
    leftovers,
    /** 이번에는 알리지 않음 (저장한 것은 그대로) */
    hideLeftovers: useCallback(() => setLeftovers([]), []),
    /**
     * 남은 작업으로 바꿔 엶: 보던 것은 저장해 남은 작업으로 두고 (두 사건을 섞지 않음), apply로 내용을 바꿈
     * 다른 탭이 쓰고 있거나, 없어졌거나 읽을 수 없거나, 보던 것을 저장할 수 없으면 null
     */
    switchTo: useCallback(
      async <T extends { skipped: number }>(
        id: string,
        read: (text: string) => T,
        apply: (next: T, dirty: boolean) => void
      ): Promise<T | null> => {
        const free = await holdDraft(id);
        const draft = free && readDraft(id);
        let next: T | null = null;
        try {
          next = draft && read(draft.text);
        } catch {
          // 읽을 수 없으면 바꾸지 않음
        }
        // 비웠으면 저장해 둔 것도 지우고, 저장하지 못했으면 파일로 저장해 둔 것만 놓아 줌
        const { bookmarks: list, info: about, dirty: open } = latest.current;
        const kept = flush();
        const busy = hasCase(list, about);
        if (!draft || !next || (busy && !kept && open)) {
          free?.();
          if (!draft) drop(id);
          return null;
        }
        const before = key.current;
        release.current?.();
        release.current = free;
        key.current = id;
        setLeftovers((all) => [
          ...(busy && kept ? [summarize(before, Date.now(), list, about)] : []),
          ...all.filter((d) => d.key !== id),
        ]);
        apply(next, draft.dirty);
        if (next.skipped) {
          // 읽지 못한 항목이 있으면 원래 것을 덮어쓰지 않게 따로 저장 (원래 것은 다음에 다시 알림)
          free?.();
          key.current = newDraftKey();
          release.current = await holdDraft(key.current);
        }
        return next;
      },
      [drop, flush]
    ),
    removeLeftover: useCallback(
      (id: string) => {
        drop(id);
        // 그사이 다른 탭에서 열었으면 그대로 둠
        void holdDraft(id).then((free) => {
          if (free) removeDraft(id);
          free?.();
        });
      },
      [drop]
    ),
  };
}
