import React, { useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useCaseFile } from '@/components/Bookmarks/useCaseFile';
import XIcon from '@/components/common/Icons/XIcon';
import { InlineButton } from '@/components/InfoCollapse/InfoCollapse.styles';
import { useBookmarks } from '@/contexts/BookmarkContext/BookmarkContext';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import { getZonedDate } from '@/utils/formatters';
import { About, Bar, Close, Item } from './CaseResume.styles';

/** 지난번에 남은 메모·북마크: 다른 사건과 섞이지 않게, 저절로 불러오지 않고 물어봄 */
const CaseResume: React.FC = () => {
  const t = useTranslations('bookmarks');
  const tCommon = useTranslations('common');
  const { config } = useConfig();
  const { leftovers, hideLeftovers, removeLeftover, hashing, unsaved, stored } =
    useBookmarks();
  const { resumeCase } = useCaseFile();
  // 지우기를 한 번 누른 것 (되돌릴 수 없으므로 한 번 더 물어봄)
  const [asked, setAsked] = useState<string | null>(null);
  // 바꿔 여는 동안 다른 것을 누르면 두 사건이 엇갈리므로
  const opening = useRef(false);
  if (!leftovers.length) return null;

  return (
    <Bar role="region" aria-label={t('leftover')}>
      <div>
        {leftovers.map(({ key, at, name, bookmarks, memo }) => (
          <Item key={key}>
            <About>
              <b>{t('leftover')}</b>{' '}
              {[
                name,
                bookmarks > 0 && t('leftoverBookmarks', { count: bookmarks }),
                memo && t('memo'),
                getZonedDate(
                  new Date(at),
                  config.ui.dateFormat,
                  config.ui.timeZone
                ),
              ]
                .filter(Boolean)
                .join(' · ')}
            </About>
            <InlineButton
              // 보던 것을 저장할 수 없거나 북마크의 해시를 계산하는 중이면 (바꾸면 해시가 빠짐) 바꾸지 않음
              disabled={(unsaved && !stored) || hashing.size > 0}
              title={t(hashing.size > 0 ? 'hashing' : 'resumeHint')}
              onClick={() => {
                if (opening.current) return;
                opening.current = true;
                void resumeCase(key).finally(() => (opening.current = false));
              }}
            >
              {t('resume')}
            </InlineButton>
            <InlineButton
              onClick={() =>
                asked === key ? removeLeftover(key) : setAsked(key)
              }
            >
              {t(asked === key ? 'removeSure' : 'removeLeftover')}
            </InlineButton>
          </Item>
        ))}
      </div>
      <Close
        type="button"
        aria-label={tCommon('close')}
        title={t('leftoverLater')}
        onClick={hideLeftovers}
      >
        <XIcon width={13} height={13} />
      </Close>
    </Bar>
  );
};

export default CaseResume;
