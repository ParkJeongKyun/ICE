'use client';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import styled from 'styled-components';
import { buttonReset } from '@/components/common/Btn/buttonReset';
import { useTranslations } from 'next-intl';
import { useSelection, useTab } from '@/contexts/TabDataContext/TabDataContext';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import eventBus from '@/types/eventBus';
import {
  SelectLabel,
  SelectValue,
  IceCopyRight,
} from '@/layouts/MainLayout/MainLayout.styles';
import SelectionEditorModal from '@/components/SelectionDisplay/SelectionEditorModal';
import { formatOffset } from '@/utils/formatters';
import { COPYRIGHT } from '@/constants/site';
import { BREAKPOINTS } from '@/layouts/MainLayout/MainLayout.styles';

const SelectionDisplay: React.FC = React.memo(() => {
  const t = useTranslations();
  const { config } = useConfig();
  const { activeKey } = useTab();
  const { activeSelectionState } = useSelection();
  const [previewRange, setPreviewRange] = useState<{
    start: number | null;
    end: number | null;
    cursor: number | null;
  } | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);

  const endTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const handlePreview = (data: {
      start: number | null;
      end: number | null;
      cursor: number | null;
    }) => {
      if (endTimeoutRef.current !== null) {
        window.clearTimeout(endTimeoutRef.current);
        endTimeoutRef.current = null;
      }
      setPreviewRange(data);
    };

    const handleEnd = () => {
      if (endTimeoutRef.current !== null) {
        window.clearTimeout(endTimeoutRef.current);
      }
      endTimeoutRef.current = window.setTimeout(() => {
        setPreviewRange(null);
        endTimeoutRef.current = null;
      }, 100);
    };

    eventBus.on('hexSelectionPreview', handlePreview);
    eventBus.on('hexSelectionEnd', handleEnd);

    return () => {
      eventBus.off('hexSelectionPreview', handlePreview);
      eventBus.off('hexSelectionEnd', handleEnd);
      if (endTimeoutRef.current !== null) {
        window.clearTimeout(endTimeoutRef.current);
        endTimeoutRef.current = null;
      }
    };
  }, [activeKey]);

  useEffect(() => {
    setPreviewRange(null);
  }, [activeKey]);

  useEffect(() => {
    if (activeSelectionState && !activeSelectionState.isDragging) {
      setPreviewRange(null);
    }
  }, [activeSelectionState]);

  const currentSelection = previewRange || activeSelectionState;

  const openEditModal = useCallback(() => {
    if (
      !currentSelection ||
      currentSelection.start === null ||
      currentSelection.end === null
    ) {
      return;
    }

    setIsModalOpen(true);
  }, [currentSelection]);

  const selectionInfo = useMemo(() => {
    if (
      !currentSelection ||
      currentSelection.start === null ||
      currentSelection.start < 0 ||
      currentSelection.end === null ||
      currentSelection.end < 0
    ) {
      return null;
    }

    const minOffset = Math.min(currentSelection.start, currentSelection.end);
    const maxOffset = Math.max(currentSelection.start, currentSelection.end);

    return {
      minOffset,
      maxOffset,
      length: maxOffset - minOffset + 1,
    };
  }, [currentSelection]);

  const showFormatted = (decimal: number) => {
    const formatted = formatOffset(decimal, config.ui.numberBase);
    const match = formatted.match(/^(.*)(\(.*\))$/);
    if (match) {
      return (
        <SelectValue>
          {match[1]}
          <SelectValue as="span">{match[2]}</SelectValue>
        </SelectValue>
      );
    }
    return <SelectValue>{formatted}</SelectValue>;
  };

  if (!selectionInfo) {
    return <IceCopyRight>{COPYRIGHT}</IceCopyRight>;
  }

  return (
    <>
      <SelectionButton
        role="button"
        onClick={openEditModal}
        aria-label={t('selectionEditor.title')}
      >
        <div>
          <SelectLabel>{t('footer.selection')}:</SelectLabel>
          {showFormatted(selectionInfo.length)}
        </div>
        <div data-first>
          <SelectLabel>{t('footer.offset')}:</SelectLabel>
          {showFormatted(selectionInfo.minOffset)}
        </div>
        <div>
          <SelectLabel>{t('footer.range')}:</SelectLabel>
          {showFormatted(selectionInfo.minOffset)}
          {' - '}
          {showFormatted(selectionInfo.maxOffset)}
        </div>
      </SelectionButton>

      <SelectionEditorModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
});

const SelectionButton = styled.button.attrs({ type: 'button' })`
  ${buttonReset}
  cursor: pointer;
  display: flex;
  /* 자리가 모자라면 항목을 통째로 다음 줄로 넘겨 가림 (값이 중간에 잘려 다른 값으로 읽히지 않게) */
  flex-wrap: wrap;
  overflow: hidden;
  min-width: 0;
  align-content: flex-start;
  column-gap: 12px;
  align-items: center;
  padding: 0 6px;
  height: 100%;

  /* 한 줄이 표시줄의 높이를 다 차지하게 (넘친 항목은 아래로 밀려 가려짐) */
  > div {
    line-height: calc(23px + var(--touch-bar));
    white-space: nowrap;
    /* 한 항목이 표시줄보다 길면 잘렸다는 표시를 */
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  /* 좁으면 오프셋부터 (하나만 보일 때 가장 필요한 값) */
  @media (max-width: ${BREAKPOINTS.mobile}) {
    > [data-first] {
      order: -1;
    }
  }
  transition:
    background-color 0.2s ease,
    color 0.2s ease;

  &:hover {
    background-color: var(--main-hover-color);
  }

  &:focus-visible {
    outline: 2px solid var(--main-hover-color);
    outline-offset: 2px;
  }
`;

SelectionDisplay.displayName = 'SelectionDisplay';

export default SelectionDisplay;
