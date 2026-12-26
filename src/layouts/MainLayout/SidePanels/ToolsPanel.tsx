import React, { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import Searcher from '@/components/Searcher/Searcher';
import DataInspector from '@/components/DataInspector/DataInspector';
import HashCalculator from '@/components/HashCalculator/HashCalculator';
import DataConverter from '@/components/DataConverter/DataConverter';
import YaraPanel from '@/components/Yara/YaraPanel';
import Bookmarks from '@/components/Bookmarks/Bookmarks';
import { useBookmarks } from '@/contexts/BookmarkContext/BookmarkContext';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import eventBus from '@/types/eventBus';
import { ToolTab, ToolTabs } from './ToolsPanel.styles';

/** 떠 있는 메모창이 가린 아래쪽을 스크롤해 꺼낼 수 있게 둔 자리 (메모를 적을 때마다 패널 전체를 다시 그리지 않게 따로) */
const MemoRoom: React.FC = () =>
  useBookmarks().memoOpen ? <div aria-hidden style={{ height: 360 }} /> : null;

type Group = 'find' | 'convert' | 'notes';

/**
 * 오른쪽 도구: 함께 쓰는 것끼리 묶어 탭으로
 * (검색 결과를 누르고 그 바이트의 값을 보는 일이 이어지므로 검색과 데이터 검사는 한 탭에, 야라도 찾는 일이므로 함께)
 */
const ToolsPanel: React.FC<{
  /** 첫 화면: 파일이 필요 없는 메모·북마크만 */
  notesOnly?: boolean;
}> = ({ notesOnly }) => {
  const t = useTranslations('tools');
  const { config } = useConfig();
  const v = config.ui.panelVisibility.tools;
  const [picked, setPicked] = useState<Group>('find');
  const tabs = useRef<HTMLDivElement>(null);

  // 연 탭이 없어도 자리는 그대로 두고, 파일이 있어야 하는 단추만 도구마다 끔 (탭을 닫을 때마다 화면이 바뀌지 않게)
  const groups: [Group, React.ReactNode[]][] = [
    [
      'find',
      [
        v.searcher && <Searcher />,
        v.yara && <YaraPanel />,
        v.dataInspector && <DataInspector />,
      ],
    ],
    [
      'convert',
      [
        v.hashCalculator && <HashCalculator />,
        v.dataConverter && <DataConverter />,
      ],
    ],
    ['notes', [v.bookmarks && <Bookmarks />]],
  ];
  // 설정에서 모두 끈 묶음은 탭도 없음
  const shown = groups.filter(
    ([g, tools]) => tools.some(Boolean) && (!notesOnly || g === 'notes')
  );
  const active = shown.some(([g]) => g === picked) ? picked : shown[0]?.[0];

  // 헥스 뷰어의 Ctrl+F: 다른 탭을 보고 있었어도 검색 칸이 보이게
  useEffect(() => {
    const show = () => setPicked('find');
    eventBus.on('showSearch', show);
    return () => eventBus.off('showSearch', show);
  }, []);

  if (!v.enabled) return null;

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const at = shown.findIndex(([g]) => g === active);
    const next = (at + step + shown.length) % shown.length;
    setPicked(shown[next][0]);
    tabs.current?.querySelectorAll<HTMLElement>('[role=tab]')[next]?.focus();
  };

  return (
    <div>
      {shown.length > 1 && (
        <ToolTabs
          ref={tabs}
          role="tablist"
          aria-label={t('title')}
          onKeyDown={onKeyDown}
        >
          {shown.map(([g]) => (
            <ToolTab
              key={g}
              id={`tool-tab-${g}`}
              role="tab"
              aria-selected={g === active}
              aria-controls={`tool-${g}`}
              tabIndex={g === active ? 0 : -1}
              onClick={() => setPicked(g)}
            >
              {t(g)}
            </ToolTab>
          ))}
        </ToolTabs>
      )}
      {/* 다른 탭에 갔다 와도 적던 것과 결과가 남게 가리기만 함 */}
      {shown.map(([g, tools]) => (
        <div
          key={g}
          id={`tool-${g}`}
          role={shown.length > 1 ? 'tabpanel' : undefined}
          aria-labelledby={shown.length > 1 ? `tool-tab-${g}` : undefined}
          hidden={g !== active}
        >
          {tools.map((tool, i) => (
            <React.Fragment key={i}>{tool}</React.Fragment>
          ))}
        </div>
      ))}
      <MemoRoom />
    </div>
  );
};

export default ToolsPanel;
