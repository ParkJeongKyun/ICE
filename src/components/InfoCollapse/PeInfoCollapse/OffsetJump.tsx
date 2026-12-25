import React from 'react';
import { useTranslations } from 'next-intl';
import ChevronRightIcon from '@/components/common/Icons/ChevronRightIcon';
import { useJumpToOffset } from '@/hooks/useJumpToOffset';
import { JumpButton } from '../InfoCollapse.styles';

/** 파일 안 위치인지 (어느 섹션에도 없는 주소면 엔진이 이 값을 줌) */
export const isInFile = (offset: number) => offset !== 0xffffffff;

/** 표의 줄에서 그 위치로 가는 단추 (파일 안에 없으면 없음) */
const OffsetJump: React.FC<{ offset: number }> = ({ offset }) => {
  const t = useTranslations('peInfo');
  const jump = useJumpToOffset();
  if (!isInFile(offset)) return null;
  return (
    <JumpButton onClick={() => jump(offset)} aria-label={t('jumpToOffset')}>
      <ChevronRightIcon width={12} height={12} />
    </JumpButton>
  );
};

export default OffsetJump;
