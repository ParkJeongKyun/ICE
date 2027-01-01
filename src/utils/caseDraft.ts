import { openDB, type IDBPDatabase } from 'idb';
import {
  parseBookmarks,
  serializeBookmarks,
  type Bookmark,
  type CaseInfo,
} from './bookmarks';

/**
 * 메모와 북마크를 이 브라우저에 저장 (갑자기 꺼졌을 때 이어서 하도록)
 * 페이지마다 따로 저장: 두 탭에서 다른 사건을 보아도 서로 덮어쓰지 않게
 *
 * IndexedDB에 저장: localStorage는 디스크에 늦게 쓰여, 브라우저가 강제 종료되면 마지막 몇십 초를 잃음
 * localStorage는 페이지를 떠날 때(기다릴 수 없으므로)와 IndexedDB를 쓸 수 없을 때만 쓰고,
 * 읽을 때는 둘 중 새것을 씀 (localStorage에만 저장하던 때의 것도 그대로 읽힘)
 */
const PREFIX = 'ice_case_';
const STORE = 'cases';
/** 이만큼 답이 없으면 IndexedDB를 쓸 수 없는 것으로 봄 */
const TIMEOUT_MS = 5000;

/** 지난번에 남은 작업 */
export interface CaseDraft {
  key: string;
  /** 마지막으로 바뀐 시각 (ms) */
  at: number;
  name: string;
  bookmarks: number;
  memo: boolean;
}

/** 남길 것이 있는지 (사건 이름만 먼저 적었어도) */
export const hasCase = (bookmarks: Bookmark[], info: CaseInfo) =>
  bookmarks.length > 0 || Object.values(info).some((text) => text.trim());

export const newDraftKey = () => PREFIX + crypto.randomUUID();
const isDraftKey = (key: string) => key.startsWith(PREFIX);

let opened: Promise<IDBPDatabase> | null = null;
/** 연결이 끊겼거나 열지 못했으면 다음에 다시 엶 */
const open = () =>
  (opened ??= openDB('ice', 1, {
    upgrade: (db) => void db.createObjectStore(STORE),
    blocking: (_from, _to, e) => {
      opened = null;
      (e.target as IDBDatabase).close();
    },
    terminated: () => (opened = null),
  }).catch((e) => {
    opened = null;
    throw e;
  }));
async function withDb<T>(run: (db: IDBPDatabase) => Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const late = new Promise<never>((_, fail) => {
    timer = setTimeout(() => fail(new Error('no answer')), TIMEOUT_MS);
  });
  return Promise.race([(async () => run(await open()))(), late]).finally(() =>
    clearTimeout(timer)
  );
}
/** 디스크에 쓰일 때까지 기다림 (strict) */
const change = (
  run: (store: {
    put: (text: string, key: string) => Promise<unknown>;
    delete: (key: string) => Promise<unknown>;
    clear: () => Promise<unknown>;
  }) => Promise<unknown>
) =>
  withDb(async (db) => {
    const tx = db.transaction(STORE, 'readwrite', { durability: 'strict' });
    await Promise.all([run(tx.store), tx.done]);
  });

const local = {
  get: (key: string) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  /** 자리가 모자라면 거짓, 앞서 저장한 것은 그대로 */
  put: (key: string, text: string) => {
    try {
      localStorage.setItem(key, text);
      return true;
    } catch {
      return false;
    }
  },
  remove: (key: string) => {
    try {
      localStorage.removeItem(key);
    } catch {
      // 저장소를 쓸 수 없으면 지울 것도 없음
    }
  },
  keys: () => {
    try {
      return Object.keys(localStorage).filter(isDraftKey);
    } catch {
      return [];
    }
  },
};

/** 저장한 시각 (읽을 수 없으면 -1) */
const atOf = (text?: string | null) => {
  try {
    return text ? Number(JSON.parse(text).at) || 0 : -1;
  } catch {
    return -1;
  }
};
let last = 0;
/** 컴퓨터 시계가 뒤로 가도 나중에 저장한 것이 새것이 되게 */
const pack = (bookmarks: Bookmark[], info: CaseInfo, dirty: boolean) => {
  last = Math.max(Date.now(), last + 1);
  const file = JSON.parse(serializeBookmarks(bookmarks, info));
  return JSON.stringify({ ...file, at: last, dirty });
};

/** 저장했는지 (자리가 모자라거나 저장소를 쓸 수 없으면 거짓, 앞서 저장한 것은 그대로) */
export async function writeDraft(
  key: string,
  bookmarks: Bookmark[],
  info: CaseInfo,
  dirty: boolean
) {
  const text = pack(bookmarks, info, dirty);
  try {
    await change((store) => store.put(text, key));
  } catch {
    return atOf(local.get(key)) > atOf(text) || local.put(key, text);
  }
  // 저장하는 동안 페이지를 떠나며 남긴 더 새것은 지우지 않음
  if (atOf(local.get(key)) <= atOf(text)) local.remove(key);
  return true;
}

/** 페이지를 떠날 때: 기다리지 않고 바로 남김 (비운 것도, 앞서 저장한 것이 되살아나지 않게) */
export const leaveDraft = (
  key: string,
  bookmarks: Bookmark[],
  info: CaseInfo,
  dirty: boolean
) => local.put(key, pack(bookmarks, info, dirty));

/** 둘 중 새것 */
async function newest(key: string) {
  const kept: string | undefined = await withDb((db) =>
    db.get(STORE, key)
  ).catch(() => undefined);
  const left = local.get(key);
  return atOf(left) > atOf(kept) ? left : (kept ?? null);
}

/** 저장한 내용 (dirty: 파일로는 저장하지 않은 것이 있음), 없으면 null */
export async function readDraft(key: string) {
  const text = await newest(key);
  if (!text || atOf(text) < 0) return null;
  last = Math.max(last, atOf(text));
  return { text, dirty: JSON.parse(text).dirty !== false };
}

/** 목록에 보일 내용 */
export const summarize = (
  key: string,
  at: number,
  bookmarks: Bookmark[],
  info: CaseInfo
): CaseDraft => ({
  key,
  at,
  name: info.name.trim() || info.author.trim(),
  bookmarks: bookmarks.length,
  memo: !!info.memo.trim(),
});

/** 지웠는지 (다 지우기 전에 닫혀도 되살아나지 않게, 비웠다고 먼저 남김) */
export async function removeDraft(key: string) {
  const empty = pack([], { name: '', author: '', memo: '' }, false);
  const left = local.put(key, empty);
  if (!left) local.remove(key);
  try {
    await change((store) => store.delete(key));
  } catch {
    return left;
  }
  // 지우는 동안 새로 적고 떠난 것은 지우지 않음
  if (atOf(local.get(key)) <= atOf(empty)) local.remove(key);
  return true;
}
export async function removeAllDrafts() {
  local.keys().forEach(local.remove);
  await change((store) => store.clear()).catch(() => {});
}

/**
 * 이 페이지가 쓰고 있음을 다른 탭에 알림 (탭이 닫히거나 꺼지면 저절로 풀림), 돌려준 함수로 풂
 * 다른 탭이 쓰고 있으면 null
 */
export async function holdDraft(key: string): Promise<(() => void) | null> {
  if (!navigator.locks) return () => {};
  return new Promise((done) => {
    navigator.locks
      .request(key, { ifAvailable: true }, (lock) => {
        if (!lock) return done(null);
        return new Promise<void>((release) => done(release));
      })
      .catch(() => done(() => {}));
  });
}

/** 지난번에 남은 작업들 (다른 탭에서 지금 쓰는 것은 빼고), 최근 것부터 */
export async function leftoverDrafts(mine: string): Promise<CaseDraft[]> {
  const list = () => withDb((db) => db.getAllKeys(STORE));
  // 늦게 열리는 것이면 한 번 더 (남은 작업이 있는데 없는 것처럼 보이지 않게)
  const kept = await list()
    .catch(list)
    .catch(() => []);
  const found = await Promise.all(
    [...new Set([...kept.map(String), ...local.keys()])]
      .filter((key) => key !== mine)
      .map(async (key): Promise<CaseDraft | null> => {
        const free =
          !navigator.locks ||
          (await navigator.locks.request(
            key,
            // 살펴보는 탭끼리는 서로 막지 않게
            { ifAvailable: true, mode: 'shared' },
            (lock) => !!lock
          ));
        const text = free && (await newest(key));
        if (!text) return null;
        try {
          const { bookmarks, info, skipped } = parseBookmarks(text);
          if (!skipped && !hasCase(bookmarks, info)) {
            // 비우고 떠난 것
            await removeDraft(key);
            return null;
          }
          return summarize(key, atOf(text), bookmarks, info);
        } catch {
          return null;
        }
      })
  );
  return found.filter((d) => d !== null).sort((a, b) => b.at - a.at);
}
