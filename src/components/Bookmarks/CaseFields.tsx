import React from 'react';
import { useTranslations } from 'next-intl';
import {
  SearchData,
  SearchDiv,
  SearchInput,
  SearchLabel,
} from '@/components/Searcher/Searcher.styles';
import { useBookmarks } from '@/contexts/BookmarkContext/BookmarkContext';

/** 사건 이름과 작성자 (메모 탭과 메모창에 같은 것이 보임) */
const CaseFields: React.FC = () => {
  const t = useTranslations('bookmarks');
  const { info, setInfo } = useBookmarks();
  return (
    <>
      {(
        [
          ['name', t('caseName')],
          ['author', t('author')],
        ] as const
      ).map(([key, label]) => (
        <SearchDiv key={key}>
          <SearchLabel>{label}</SearchLabel>
          <SearchData>
            <SearchInput
              aria-label={label}
              maxLength={500}
              spellCheck={false}
              autoComplete="off"
              value={info[key]}
              onChange={(e) => setInfo({ [key]: e.target.value })}
            />
          </SearchData>
        </SearchDiv>
      ))}
    </>
  );
};

export default CaseFields;
