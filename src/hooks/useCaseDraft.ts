import { useCallback, useEffect, useRef, useState } from 'react';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import type { Bookmark, CaseInfo } from '@/utils/bookmarks';
import {
  hasCase,
  holdDraft,
  leaveDraft,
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

interface Case {
  bookmarks: Bookmark[];
  info: CaseInfo;
  dirty: boolean;
}
const sameCase = (a: Case | null, b: Case) =>
  a?.bookmarks === b.bookmarks && a.info === b.info && a.dirty === b.dirty;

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

  /** 지금 자리에 저장이 끝난 내용 */
  const saved = useRef<Case | null>(null);
  /** 지금 자리에 저장한 것이 있을 수 있는지 (없으면 비었을 때 지울 것도 없음) */
  const used = useRef(false);
  const writing = useRef(Promise.resolve(false));
  const channel = useRef<BroadcastChannel | null>(null);
  /** 저장을 끈 횟수 (끄기 전에 시작한 저장은 지워졌으므로 저장된 것으로 치지 않게) */
  const offs = useRef(0);

  const write = useCallback(async () => {
    const now = latest.current;
    const id = key.current;
    const off = offs.current;
    if (!now.autoSave) return false;
    const filled = hasCase(now.bookmarks, now.info);
    let ok = true;
    if ((filled || used.current) && !sameCase(saved.current, now)) {
      used.current = true;
      ok = filled
        ? await writeDraft(id, now.bookmarks, now.info, now.dirty)
        : await removeDraft(id);
      if (!latest.current.autoSave) {
        // 그사이 껐으면 남기지 않음 (IndexedDB가 늦어 localStorage에 적었을 수 있음)
        await removeDraft(id);
        return false;
      }
      // 껐다 켰거나 다른 작업으로 바꿨으면 지금 자리의 것이 아님
      if (ok && key.current === id && offs.current === off) saved.current = now;
    }
    setFailed(!ok);
    return ok;
  }, []);
  /** 지금 내용을 저장 (앞의 저장이 끝난 뒤에 차례로) */
  const flush = useCallback(() => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
    writing.current = writing.current.then(write);
    return writing.current;
  }, [write]);

  /** 이 자리를 이 페이지의 것으로 */
  const settle = useCallback((id: string, opened: boolean) => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
    key.current = id;
    saved.current = null;
    used.current = opened;
  }, []);

  useEffect(() => {
    let left = false;
    settle(newDraftKey(), false);
    const id = key.current;
    void holdDraft(id).then((free) => {
      if (left || key.current !== id) free?.();
      else release.current = free;
    });
    const leave = () => {
      const now = latest.current;
      if (!now.autoSave || sameCase(saved.current, now)) return;
      if (!used.current && !hasCase(now.bookmarks, now.info)) return;
      used.current = true;
      leaveDraft(key.current, now.bookmarks, now.info, now.dirty);
      void flush();
    };
    let removed: BroadcastChannel | null = null;
    try {
      removed = new BroadcastChannel('ice_case_removed');
      removed.onmessage = ({ data }) =>
        setLeftovers((list) => list.filter((d) => d.key !== data));
    } catch {
      // 사이트 데이터를 막은 파이어폭스: 다른 탭에 알리지 못할 뿐임
    }
    channel.current = removed;
    window.addEventListener('pagehide', leave);
    document.addEventListener('visibilitychange', leave);
    return () => {
      leave();
      left = true;
      release.current?.();
      removed?.close();
      window.removeEventListener('pagehide', leave);
      document.removeEventListener('visibilitychange', leave);
    };
  }, [flush, settle]);

  useEffect(() => {
    timer.current ??= window.setTimeout(flush, WAIT_MS);
  }, [bookmarks, info, dirty, autoSave, flush]);

  useEffect(() => {
    if (!autoSave) {
      // 끄면 저장해 둔 것도 남기지 않음
      offs.current++;
      void removeAllDrafts();
      saved.current = null;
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
        const draft = free && (await readDraft(id));
        let next: T | null = null;
        try {
          next = draft && read(draft.text);
        } catch {
          // 읽을 수 없으면 바꾸지 않음
        }
        // 비웠으면 저장해 둔 것도 지우고, 저장하지 못했으면 파일로 저장해 둔 것만 놓아 줌
        let kept: boolean;
        do kept = await flush();
        while (
          // 저장하는 동안 바뀐 것까지
          kept &&
          !sameCase(saved.current, latest.current) &&
          used.current
        );
        const { bookmarks: list, info: about, dirty: open } = latest.current;
        const busy = hasCase(list, about);
        if (!draft || !next || (busy && !kept && open)) {
          free?.();
          if (!draft) drop(id);
          return null;
        }
        const before = key.current;
        release.current?.();
        release.current = free;
        settle(id, true);
        // 바꾼 내용이 화면에 오르기 전에 떠나도, 보던 것을 이 자리에 적지 않게
        saved.current = latest.current;
        setLeftovers((all) => [
          ...(busy && kept ? [summarize(before, Date.now(), list, about)] : []),
          ...all.filter((d) => d.key !== id),
        ]);
        apply(next, draft.dirty);
        if (next.skipped) {
          // 읽지 못한 항목이 있으면 원래 것을 덮어쓰지 않게 따로 저장 (원래 것은 다음에 다시 알림)
          free?.();
          settle(newDraftKey(), false);
          saved.current = latest.current;
          release.current = await holdDraft(key.current);
        }
        return next;
      },
      [drop, flush, settle]
    ),
    removeLeftover: useCallback(
      (id: string) => {
        drop(id);
        // 그사이 다른 탭에서 열었으면 그대로 둠
        void holdDraft(id).then(async (free) => {
          if (!free) return;
          await removeDraft(id);
          free();
          channel.current?.postMessage(id);
        });
      },
      [drop]
    ),
  };
}
