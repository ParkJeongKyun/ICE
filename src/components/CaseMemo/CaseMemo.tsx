'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import CaseFields from '@/components/Bookmarks/CaseFields';
import LoadButton from '@/components/Bookmarks/LoadButton';
import { useCaseFile } from '@/components/Bookmarks/useCaseFile';
import NoteIcon from '@/components/common/Icons/NoteIcon';
import XIcon from '@/components/common/Icons/XIcon';
import { InlineButton } from '@/components/InfoCollapse/InfoCollapse.styles';
import { useBookmarks } from '@/contexts/BookmarkContext/BookmarkContext';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import { useDisk, usePlaceText } from '@/contexts/DiskContext/DiskContext';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import { COARSE } from '@/constants/touch';
import { useFloatingWindow } from '@/hooks/useFloatingWindow';
import { useSelectedRange } from '@/hooks/useSelectedRange';
import { hasCase } from '@/utils/caseDraft';
import { formatOffset, getZonedDate } from '@/utils/formatters';
import {
  CloseButton,
  Dot,
  Edge,
  Fields,
  Header,
  MemoButton,
  Status,
  Text,
  Title,
  Tools,
  Window,
} from './CaseMemo.styles';
import { shownName } from '@/utils/shownName';

const WINDOW_ID = 'case-memo';
const MIN = { width: 300, height: 200 };
const INITIAL = { width: 440, height: 340 };
const FOOTER = 24;
const EDGES = ['n', 's', 'w', 'e', 'nw', 'ne', 'sw', 'se'] as const;

/** 보고 있는 파일의 위치와 고른 범위를 메모에 넣음 (선택은 자주 바뀌므로 이 단추만 다시 그림) */
const InsertPlace: React.FC<{ insert: (text: string) => void }> = ({
  insert,
}) => {
  const t = useTranslations('bookmarks');
  const { activeData } = useTab();
  const { config } = useConfig();
  const placeText = usePlaceText();
  const { outerPlaces } = useDisk();
  const range = useSelectedRange();

  const place = () => {
    if (!activeData) return;
    const { file, diskSource: disk } = activeData;
    // 기록에 남는 글이므로 숨은 문자는 드러내 적음
    const path = shownName(
      disk
        ? placeText([
            ...outerPlaces(disk.imageKey),
            {
              image: disk.imageName,
              partition: disk.partitionInfo,
              path: disk.entry.path,
            },
          ])
        : file.name
    );
    insert(
      range
        ? `${path} @ ${formatOffset(range.offset, config.ui.numberBase)}, ${t('bytes', { count: range.length })}`
        : path
    );
  };
  return (
    <InlineButton
      disabled={!activeData}
      title={t('insertPlaceHint')}
      onClick={place}
    >
      {t('insertPlace')}
    </InlineButton>
  );
};

const MemoWindow: React.FC = () => {
  const t = useTranslations('bookmarks');
  const tCommon = useTranslations('common');
  const { bookmarks, info, setInfo, memoOpen, setMemoOpen, unsaved, stored } =
    useBookmarks();
  const { config } = useConfig();
  const { saveCase } = useCaseFile();
  const { rect, startDrag } = useFloatingWindow(
    'ice_memo_window',
    MIN,
    INITIAL,
    FOOTER
  );
  const text = useRef<HTMLTextAreaElement>(null);
  const { dateFormat, timeZone } = config.ui;

  // 열면 바로 쓸 수 있게 (처음에는 글 끝에서, 다시 열면 쓰던 자리에서)
  // 휴대폰은 자판이 화면을 가리므로 글 칸을 눌렀을 때만
  const opened = useRef(false);
  useEffect(() => {
    const el = text.current;
    if (!memoOpen || !el || window.matchMedia(COARSE).matches) return;
    el.focus();
    if (!opened.current) el.setSelectionRange(el.value.length, el.value.length);
    opened.current = true;
  }, [memoOpen]);

  const close = () => {
    setMemoOpen(false);
    document.getElementById(`${WINDOW_ID}-button`)?.focus();
  };

  /** 커서 자리에 넣음 */
  const insert = (added: string) => {
    const el = text.current;
    if (!el) return;
    el.focus();
    // execCommand로 넣어야 실행 취소(Ctrl+Z)가 이어짐, 안 되는 브라우저면 직접
    if (document.execCommand('insertText', false, added)) return;
    el.setRangeText(added, el.selectionStart, el.selectionEnd, 'end');
    setInfo({ memo: el.value });
  };
  // 시각은 줄 맨 앞에 (줄 중간이면 새 줄에)
  const insertTime = () => {
    const el = text.current;
    if (!el) return;
    const at = el.selectionStart;
    const newLine = at > 0 && el.value[at - 1] !== '\n' ? '\n' : '';
    insert(`${newLine}[${getZonedDate(new Date(), dateFormat, timeZone)}] `);
  };

  // 저장 창에서 취소했는지 알 수 없으므로, 바뀐 것이 없어도 다시 저장할 수 있게
  const hasContent = hasCase(bookmarks, info);
  const onKeyDown = (e: React.KeyboardEvent) => {
    // 한글을 조합하는 중의 Esc는 조합을 끝내는 것
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'Escape') {
      e.stopPropagation();
      close();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      if (hasContent) saveCase();
    }
  };

  return (
    <Window
      id={WINDOW_ID}
      role="dialog"
      aria-label={t('memo')}
      hidden={!memoOpen}
      style={{
        left: rect.x,
        top: rect.y,
        width: rect.width,
        height: rect.height,
      }}
      onKeyDown={onKeyDown}
    >
      <Header
        onPointerDown={(e) => {
          const onButton = (e.target as Element).closest('button');
          if (!onButton) startDrag(e, 'move');
        }}
      >
        <NoteIcon width={14} height={14} />
        <Title>{t('memo')}</Title>
        <CloseButton
          aria-label={tCommon('close')}
          title={`${tCommon('close')} (Esc)`}
          onClick={close}
        >
          <XIcon width={14} height={14} />
        </CloseButton>
      </Header>
      <Fields>
        <CaseFields />
      </Fields>
      <Text
        ref={text}
        aria-label={t('memo')}
        placeholder={`${t('memoHint')}\n\n${t(stored ? 'memoStoredHint' : 'memoNotStoredHint')}`}
        value={info.memo}
        onChange={(e) => setInfo({ memo: e.target.value })}
      />
      <Tools>
        <InlineButton title={t('insertTimeHint')} onClick={insertTime}>
          {t('insertTime')}
        </InlineButton>
        <InsertPlace insert={insert} />
        <Status>
          {unsaved && stored && (
            <span title={t('storedHint')}>{t('stored')}</span>
          )}
          {unsaved && !stored && (
            <>
              <Dot />
              <span title={t('unsavedHint')}>{t('unsaved')}</span>
            </>
          )}
          {!unsaved && hasContent && (
            <span title={t('unchangedHint')}>{t('unchanged')}</span>
          )}
        </Status>
        <LoadButton />
        <InlineButton
          disabled={!hasContent}
          title={t('saveHint')}
          onClick={saveCase}
        >
          {t('save')}
        </InlineButton>
      </Tools>
      {EDGES.map((grip) => (
        <Edge
          key={grip}
          $grip={grip}
          data-grip={grip}
          onPointerDown={(e) => startDrag(e, grip)}
        />
      ))}
    </Window>
  );
};

/** 상태 표시줄의 메모 단추와, 다른 화면을 보면서 쓰는 떠 있는 메모창 */
const CaseMemo: React.FC = () => {
  const t = useTranslations('bookmarks');
  const { memoOpen, setMemoOpen, unsaved, stored } = useBookmarks();
  const losing = unsaved && !stored;
  // 처음 열 때 만들고, 닫아도 남겨 둠 (커서 자리와 실행 취소가 이어지게)
  const [made, setMade] = useState(false);
  if (memoOpen && !made) setMade(true);

  return (
    <>
      <MemoButton
        type="button"
        id={`${WINDOW_ID}-button`}
        $open={memoOpen}
        aria-expanded={memoOpen}
        aria-controls={made ? WINDOW_ID : undefined}
        aria-label={t('openMemo')}
        title={losing ? t('unsavedHint') : t('memoButtonHint')}
        onClick={() => setMemoOpen(!memoOpen)}
      >
        <NoteIcon width={14} height={14} />
        {t('notes')}
        {losing && <Dot />}
      </MemoButton>
      {made && <MemoWindow />}
    </>
  );
};

export default CaseMemo;
