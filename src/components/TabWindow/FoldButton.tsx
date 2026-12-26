import React from 'react';
import { useTranslations } from 'next-intl';
import { HeaderBtn } from '@/components/DiskFileList/DiskFileList.styles';
import { useCenterView } from '@/contexts/CenterViewContext/CenterViewContext';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';

/** 칸을 접고 펼침 (둘 다 접히지는 않음: 하나를 접으면 다른 하나가 넓어짐) */
const FoldButton: React.FC<{ pane: 'disk' | 'file' }> = ({ pane }) => {
  const t = useTranslations('centerView');
  const { view, setView } = useCenterView();
  const { isEmpty } = useTab();
  const folded = view === (pane === 'disk' ? 'hex' : 'list');
  const label = t(`${pane}${folded ? 'Open' : 'Fold'}`);
  // 디스크 칸은 위로, 파일 칸은 아래로 접힘
  const up = (pane === 'disk') !== folded;
  return (
    <HeaderBtn
      type="button"
      aria-label={label}
      title={label}
      aria-expanded={!folded}
      // 연 파일이 없으면 접어도 보일 것이 없음
      disabled={isEmpty}
      onClick={() =>
        setView(folded ? 'split' : pane === 'disk' ? 'hex' : 'list')
      }
    >
      <svg
        width={12}
        height={12}
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d={up ? 'M3.5 10.5 8 6l4.5 4.5' : 'M3.5 5.5 8 10l4.5-4.5'} />
      </svg>
    </HeaderBtn>
  );
};

export default FoldButton;
