import { useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { useBookmarks } from '@/contexts/BookmarkContext/BookmarkContext';
import eventBus from '@/types/eventBus';
import { saveFile } from '@/utils/saveFile';

/** 내용을 'ice-시각.확장자' 파일로 내려받음 */
export function download(content: string, type: string, extension: string) {
  const stamp = new Date().toISOString().slice(0, 19).replace(/\D/g, '');
  saveFile(new Blob([content], { type }), `ice-${stamp}.${extension}`);
}

/** 메모와 북마크를 파일(JSON) 하나로 저장하고 불러오기 (북마크 패널과 메모창이 함께 씀) */
export function useCaseFile() {
  const t = useTranslations('bookmarks');
  const { save, load, resume, setMemoOpen } = useBookmarks();

  const saveCase = useCallback(
    () => download(save(), 'application/json', 'json'),
    [save]
  );

  const loadWith = useCallback(
    async (run: () => ReturnType<typeof resume>) => {
      try {
        const result = await run();
        if (!result) return;
        const { count, same, skipped, memo, unused, replaced } = result;
        eventBus.emit('toast', {
          code: 'BOOKMARKS_LOADED',
          message: [
            (count > 0 || !memo) && t('loaded', { count }),
            memo && t('memoLoaded'),
            same > 0 && t('alreadyHere', { count: same }),
            unused && t('infoKept', { info: unused }),
            replaced && t('infoReplaced', { info: replaced }),
            skipped > 0 && t('skipped', { count: skipped }),
          ]
            .filter(Boolean)
            .join('\n'),
        });
      } catch {
        eventBus.emit('toast', { code: 'BOOKMARKS_INVALID' });
      }
    },
    [t]
  );
  const loadCase = useCallback(
    (file: File) => loadWith(async () => load(await file.text())),
    [loadWith, load]
  );
  /** 지난번에 이 브라우저에 남은 작업을 이어서 */
  const resumeCase = useCallback(
    (key: string) =>
      loadWith(async () => {
        const result = await resume(key);
        if (!result) eventBus.emit('toast', { code: 'CASE_NOT_RESUMED' });
        // 북마크가 없으면 볼 곳이 메모창밖에 없음
        if (result && !result.count) setMemoOpen(true);
        return result;
      }),
    [loadWith, resume, setMemoOpen]
  );

  return { saveCase, loadCase, resumeCase };
}
