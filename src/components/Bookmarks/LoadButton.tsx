import React, { useRef } from 'react';
import { useTranslations } from 'next-intl';
import { InlineButton } from '@/components/InfoCollapse/InfoCollapse.styles';
import { useCaseFile } from './useCaseFile';

/** 저장한 메모·북마크 파일 불러오기 */
const LoadButton: React.FC = () => {
  const t = useTranslations('bookmarks');
  const { loadCase } = useCaseFile();
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <InlineButton onClick={() => input.current?.click()}>
        {t('load')}
      </InlineButton>
      <input
        ref={input}
        type="file"
        accept=".json"
        hidden
        aria-label={t('load')}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void loadCase(file);
          e.target.value = '';
        }}
      />
    </>
  );
};

export default LoadButton;
