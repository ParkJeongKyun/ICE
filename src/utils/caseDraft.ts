import {
  parseBookmarks,
  serializeBookmarks,
  type Bookmark,
  type CaseInfo,
} from './bookmarks';

/**
 * 메모와 북마크를 이 브라우저에 저장 (갑자기 꺼졌을 때 이어서 하도록)
 * 페이지마다 따로 저장: 두 탭에서 다른 사건을 보아도 서로 덮어쓰지 않게
 */
const PREFIX = 'ice_case_';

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
export const isDraftKey = (key: string | null) => !!key?.startsWith(PREFIX);

/** 저장했는지 (자리가 모자라거나 저장소를 쓸 수 없으면 거짓, 앞서 저장한 것은 그대로) */
export function writeDraft(
  key: string,
  bookmarks: Bookmark[],
  info: CaseInfo,
  dirty: boolean
) {
  try {
    const file = JSON.parse(serializeBookmarks(bookmarks, info));
    localStorage.setItem(
      key,
      JSON.stringify({ ...file, at: Date.now(), dirty })
    );
    return true;
  } catch {
    return false;
  }
}

/** 저장한 내용 (dirty: 파일로는 저장하지 않은 것이 있음), 없으면 null */
export function readDraft(key: string) {
  try {
    const text = localStorage.getItem(key);
    return text ? { text, dirty: JSON.parse(text).dirty !== false } : null;
  } catch {
    return null;
  }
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

export function removeDraft(key: string) {
  try {
    localStorage.removeItem(key);
  } catch {
    // 저장소를 쓸 수 없으면 지울 것도 없음
  }
}

const draftKeys = () => {
  try {
    return Object.keys(localStorage).filter(isDraftKey);
  } catch {
    return [];
  }
};
export const removeAllDrafts = () => draftKeys().forEach(removeDraft);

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
  const found = await Promise.all(
    draftKeys()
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
        const draft = free && readDraft(key);
        if (!draft) return null;
        try {
          const { bookmarks, info } = parseBookmarks(draft.text);
          const at = Number(JSON.parse(draft.text).at) || 0;
          return summarize(key, at, bookmarks, info);
        } catch {
          return null;
        }
      })
  );
  return found.filter((d) => d !== null).sort((a, b) => b.at - a.at);
}
