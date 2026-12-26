import React, { createContext, useContext, useState } from 'react';
import {
  CollapsIconDiv,
  CollapseContainer,
  CollapseContent,
  CollapseHeader,
  PlainContent,
  PlainTitle,
  Title,
} from './Collapse.styles';
import MinusIcon from '@/components/common/Icons/MinusIcon';
import PlusIcon from '@/components/common/Icons/PlusIcon';
import {
  useTab,
  useCollapseState,
} from '@/contexts/TabDataContext/TabDataContext';

interface CollapseProps {
  title: string;
  children: React.ReactNode;
  open?: boolean;
  removePadding?: boolean;
  /** 탭별 상태 유지를 위한 고유 id. 지정하면 탭 전환 후에도 열림/닫힘 상태가 보존됩니다. */
  id?: string;
}

const Plain = createContext<'plain' | 'titled' | null>(null);
/** 이 안의 Collapse는 접는 줄 없이 내용만 (자리의 메뉴가 제목을 대신할 때), titled: 한 자리에 여럿이라 작은 제목은 둠 */
export const PlainCollapse: React.FC<{
  titled?: boolean;
  children: React.ReactNode;
}> = ({ titled, children }) => (
  <Plain.Provider value={titled ? 'titled' : 'plain'}>
    {children}
  </Plain.Provider>
);

const Collapse: React.FC<CollapseProps> = ({
  title,
  children,
  open,
  removePadding,
  id,
}) => {
  // id가 없으면 로컬 상태만 사용 (Tools 패널 등 탭 무관 컴포넌트)
  const [localOpen, setLocalOpen] = useState(open ?? false);

  // Hooks는 항상 호출해야 하므로 조건부로 사용값만 선택
  const { activeKey } = useTab();
  const { collapseStates, setCollapseOpen } = useCollapseState();

  const isOpen = id
    ? (collapseStates[activeKey]?.[id] ?? open ?? false)
    : localOpen;

  const plain = useContext(Plain);

  const toggleCollapse = () => {
    if (id) {
      setCollapseOpen(activeKey, id, !isOpen);
    } else {
      setLocalOpen((prev) => !prev);
    }
  };

  if (plain)
    return (
      <PlainContent $removePadding={removePadding}>
        {plain === 'titled' && (
          <PlainTitle $inset={removePadding}>{title}</PlainTitle>
        )}
        {children}
      </PlainContent>
    );

  return (
    <CollapseContainer>
      <CollapseHeader onClick={toggleCollapse} aria-expanded={isOpen}>
        <CollapsIconDiv>
          {isOpen ? (
            <MinusIcon height={13} width={13} color={`var(--main-color)`} />
          ) : (
            <PlusIcon height={13} width={13} color={`var(--main-color)`} />
          )}
        </CollapsIconDiv>
        <Title>{title}</Title>
      </CollapseHeader>
      {isOpen && (
        <CollapseContent $removePadding={removePadding}>
          {children}
        </CollapseContent>
      )}
    </CollapseContainer>
  );
};

export default Collapse;
