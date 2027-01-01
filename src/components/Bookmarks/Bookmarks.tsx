'use client';

import React, { useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { CollapseContent } from '@/components/common/Collapse/Collapse.styles';
import ConfirmDialog from '@/components/common/ConfirmDialog/ConfirmDialog';
import NoteIcon from '@/components/common/Icons/NoteIcon';
import TrashIcon from '@/components/common/Icons/TrashIcon';
import {
  InlineButton,
  NoDataMessage,
} from '@/components/InfoCollapse/InfoCollapse.styles';
import { useBookmarks } from '@/contexts/BookmarkContext/BookmarkContext';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import { useSelectedRange } from '@/hooks/useSelectedRange';
import { useShowRange } from '@/hooks/useShowRange';
import eventBus from '@/types/eventBus';
import { MAX_NOTE, type Bookmark } from '@/utils/bookmarks';
import { hasCase } from '@/utils/caseDraft';
import { formatOffset } from '@/utils/formatters';
import {
  Buttons,
  Detail,
  IconButton,
  Item,
  ItemHead,
  ItemLink,
  List,
  Note,
  PreviewButton,
} from './Bookmarks.styles';
import CaseFields from './CaseFields';
import LoadButton from './LoadButton';
import { download, useCaseFile } from './useCaseFile';
import { useReport } from './useReport';
import { shownName } from '@/utils/shownName';

/** 고른 범위를 북마크 (선택은 자주 바뀌므로 이 단추만 다시 그림) */
const AddRange: React.FC = () => {
  const t = useTranslations('bookmarks');
  const { add } = useBookmarks();
  const range = useSelectedRange();
  if (!range) return null;
  return (
    <InlineButton onClick={() => add(range)}>
      {t('addRange', { count: range.length })}
    </InlineButton>
  );
};

/** 사건 메모의 앞부분: 누르면 메모창이 열림 (고치는 곳은 메모창 하나) */
const MemoPreview: React.FC = () => {
  const t = useTranslations('bookmarks');
  const { info, memoOpen, setMemoOpen } = useBookmarks();
  return (
    <PreviewButton
      aria-label={t('openMemo')}
      aria-expanded={memoOpen}
      onClick={() => setMemoOpen(!memoOpen)}
    >
      <NoteIcon width={14} height={14} />
      <span>{info.memo.trim().split('\n')[0] || t('writeMemo')}</span>
    </PreviewButton>
  );
};

/** 메모·북마크 패널: 메모 미리보기, 모으기, 보고서·CSV 내보내기, 파일로 저장·불러오기 */
const Bookmarks: React.FC = () => {
  const t = useTranslations('bookmarks');
  const { config } = useConfig();
  const { tabData, activeData } = useTab();
  const {
    bookmarks,
    info,
    hashing,
    add,
    setNote,
    remove,
    tabOf,
    open,
    hash,
    cancelHash,
    check,
    canOpen,
  } = useBookmarks();
  const { saveCase } = useCaseFile();
  const started = hasCase(bookmarks, info);
  const showRange = useShowRange();
  const { html, csv, place } = useReport();
  // 메모를 적은 북마크는 지우기 전에 물어봄 (되돌릴 수 없으므로)
  const [asked, setAsked] = useState<Bookmark | null>(null);
  // 지운 뒤에는 지운 단추가 사라지므로 초점을 목록으로 (키보드로 이어서)
  const list = useRef<HTMLUListElement>(null);
  const removeOne = (id: string) => {
    remove(id);
    setTimeout(() => list.current?.focus());
  };
  // 새로 연 탭까지 보도록 최신 값으로
  const tabs = useRef(tabData);
  tabs.current = tabData;

  const show = async (b: Bookmark) => {
    const key = await open(b);
    if (!key) {
      eventBus.emit('toast', { code: 'BOOKMARK_NOT_OPEN' });
      return;
    }
    await showRange(key, b.range?.offset ?? 0, b.range?.length ?? 1);
    // 불러온 북마크: 위치와 시각까지 같아도 내용이 바뀐 파일일 수 있음
    const file = tabs.current[key]?.file;
    if (file && (await check(b, file)) === false)
      eventBus.emit('toast', { code: 'BOOKMARK_CHANGED' });
  };

  return (
    <CollapseContent>
      <CaseFields />
      <MemoPreview />
      <Buttons>
        <InlineButton disabled={!activeData} onClick={() => add()}>
          {t('addFile')}
        </InlineButton>
        <AddRange />
        <LoadButton />
      </Buttons>

      {bookmarks.length === 0 ? (
        <NoDataMessage style={{ marginTop: 8 }}>{t('empty')}</NoDataMessage>
      ) : (
        <List ref={list} tabIndex={-1} aria-label={t('title')}>
          {bookmarks.map((b) => {
            const key = tabOf(b);
            const file = key && tabData[key].file;
            return (
              <Item key={b.id}>
                <ItemHead>
                  <ItemLink title={place(b)} onClick={() => show(b)}>
                    {shownName(b.file.name)}
                  </ItemLink>
                  <IconButton
                    aria-label={`${t('remove')}: ${shownName(b.file.name)}`}
                    title={t('remove')}
                    onClick={() =>
                      b.note.trim() ? setAsked(b) : removeOne(b.id)
                    }
                  >
                    <TrashIcon width={14} height={14} />
                  </IconButton>
                </ItemHead>
                {/* 이름이 같은 파일을 구별하도록 */}
                {b.disk && <Detail>{shownName(b.disk.path)}</Detail>}
                {b.range && (
                  <Detail>
                    {formatOffset(b.range.offset, config.ui.numberBase)} ·{' '}
                    {b.range.length.toLocaleString()} B
                  </Detail>
                )}
                {b.changed && <Detail>{t('changedContent')}</Detail>}
                {/* 파일이 없어도 메모와 보고서는 되고, 그 위치로 가는 것만 안 됨 */}
                {!canOpen(b) && (
                  <Detail>
                    {t('openToJump', {
                      // 안에서 꺼낸 것이면 사용자가 가진 파일은 맨 바깥 이미지
                      name: shownName(
                        b.disk?.within?.[0].image ??
                          b.disk?.image ??
                          b.file.name
                      ),
                    })}
                  </Detail>
                )}
                {hashing.has(b.id) ? (
                  <Detail role="status">
                    {t('hashing')}{' '}
                    <InlineButton onClick={() => cancelHash(b.id)}>
                      {t('cancelHash')}
                    </InlineButton>
                  </Detail>
                ) : (
                  (!b.hashes || b.hashes.imported || b.changed) &&
                  file && (
                    <InlineButton onClick={() => hash(b, file)}>
                      {t(b.hashes ? 'hashAgain' : 'hash')}
                    </InlineButton>
                  )
                )}
                <Note
                  aria-label={`${t('note')}: ${shownName(b.file.name)}`}
                  placeholder={t('note')}
                  maxLength={MAX_NOTE}
                  value={b.note}
                  onChange={(e) => setNote(b.id, e.target.value)}
                />
              </Item>
            );
          })}
        </List>
      )}

      {/* 담은 것이 없어도 무엇을 할 수 있는지 보이게 */}
      <Buttons style={{ marginTop: 6 }}>
        {/* 해시가 빠진 보고서가 나가지 않게 계산이 끝난 뒤에 */}
        <InlineButton
          disabled={hashing.size > 0 || !started}
          onClick={() => download(html(bookmarks, info), 'text/html', 'html')}
        >
          {t('exportHtml')}
        </InlineButton>
        <InlineButton
          disabled={hashing.size > 0 || bookmarks.length === 0}
          onClick={() => download(csv(bookmarks), 'text/csv', 'csv')}
        >
          {t('exportCsv')}
        </InlineButton>
        <InlineButton disabled={!started} onClick={saveCase}>
          {t('save')}
        </InlineButton>
      </Buttons>
      {asked && (
        <ConfirmDialog
          title={t('removeTitle', { name: shownName(asked.file.name) })}
          text={t('removeText')}
          action={t('removeLeftover')}
          onConfirm={() => removeOne(asked.id)}
          onClose={() => setAsked(null)}
        />
      )}
    </CollapseContent>
  );
};

export default Bookmarks;
