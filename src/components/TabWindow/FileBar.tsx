import React from 'react';
import { useTranslations } from 'next-intl';
import {
  HeaderBtn,
  ListHeader,
} from '@/components/DiskFileList/DiskFileList.styles';
import {
  Spacer,
  ViewBtn,
  ViewTabs,
} from '@/components/DiskSearch/DiskSearch.styles';
import { useCenterView } from '@/contexts/CenterViewContext/CenterViewContext';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import FoldButton from './FoldButton';

/** 아래 칸의 머리: 고른 파일을 헥스로 볼지 어느 분석으로 볼지 */
const FileBar: React.FC = () => {
  const t = useTranslations('centerView');
  const tPart = useTranslations('fileAnalysis');
  const { activeData } = useTab();
  const { view, disk, parts, part, setPart, together, setTogether } =
    useCenterView();
  // 고를 것도 접을 것도 없으면 줄도 없음 (글 파일 등, 디스크 칸을 펼치는 단추는 그 칸의 줄에 있음)
  if (!activeData || (!parts.length && (!disk || view === 'hex'))) return null;
  const open = view !== 'list';
  return (
    <ListHeader
      role="group"
      aria-label={t('file')}
      // 접었으면 바로 아래가 상태 표시줄
      style={open ? undefined : { borderBottom: 'none' }}
    >
      <ViewTabs>
        {(['hex', ...parts] as const).map((id) => (
          <ViewBtn
            key={id}
            type="button"
            aria-pressed={open && id === part}
            onClick={() => setPart(id)}
          >
            {id === 'hex' ? t('hex') : tPart(id)}
          </ViewBtn>
        ))}
      </ViewTabs>
      <Spacer />
      {open && part !== 'hex' && (
        <HeaderBtn
          type="button"
          aria-label={t('together')}
          title={t('together')}
          aria-pressed={together}
          onClick={() => setTogether(!together)}
        >
          {/* 위아래로 나눈 칸 */}
          <svg
            width={13}
            height={13}
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.4}
            aria-hidden
          >
            <rect x="2" y="2.5" width="12" height="11" rx="1" />
            <path d="M2 8h12" />
          </svg>
        </HeaderBtn>
      )}
      {disk && <FoldButton pane="file" />}
    </ListHeader>
  );
};

export default FileBar;
