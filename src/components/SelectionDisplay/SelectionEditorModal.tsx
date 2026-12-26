'use client';
import React, { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useSelection, useTab } from '@/contexts/TabDataContext/TabDataContext';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import { getOffsetPrefix } from '@/utils/formatters';
import {
  cleanDigits,
  inBase,
  nextBase,
  parseOffsetInput,
  type OffsetText,
} from '@/utils/offsetUtils';
import { useEscape } from '@/hooks/useEscape';
import { useJumpToOffset } from '@/hooks/useJumpToOffset';
import Tooltip from '@/components/common/Tooltip/Tooltip';
import XIcon from '@/components/common/Icons/XIcon';
import {
  SelectionModalOverlay,
  SelectionModalBox,
  SelectionModalHeader,
  SelectionModalTitle,
  SelectionModalBody,
  SelectionModalClose,
  SelectionModalActions,
  SelectionModalInput,
  SelectionModalButton,
  SelectionModeGroup,
  SelectionModeButton,
  SelectionModalGrid,
  SelectionRow,
  SelectionRowLabel,
  SelectionRowInput,
  SelectionRadixButton,
} from './SelectionEditorModal.styles';

const decimal = (value: number): OffsetText => ({
  text: String(value),
  base: 'decimal',
});

interface SelectionEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SelectionEditorModal: React.FC<SelectionEditorModalProps> = ({
  isOpen,
  onClose,
}) => {
  const t = useTranslations();
  const { config, updateConfig } = useConfig();
  const { activeData } = useTab();
  const { activeSelectionState } = useSelection();
  const jump = useJumpToOffset();

  const fileSize = activeData?.file?.size || 0;
  const radixLabel = getOffsetPrefix(config.ui.numberBase);

  const [mode, setMode] = useState<'range' | 'length'>('length');
  const [fields, setFields] = useState<
    Record<'start' | 'end' | 'length', OffsetText>
  >({ start: decimal(0), end: decimal(0), length: decimal(1) });

  const { numberBase } = config.ui;
  // 진법을 바꿔도 적은 값은 그대로 (글자만 새 진법으로)
  const input = (key: keyof typeof fields) => ({
    type: 'text',
    value: inBase(fields[key], numberBase),
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      const text = cleanDigits(e.target.value, numberBase);
      setFields((prev) => ({ ...prev, [key]: { text, base: numberBase } }));
    },
  });
  const valueOf = ({ text, base }: OffsetText) => parseOffsetInput(text, base);
  const toggleRadix = () =>
    updateConfig({ ui: { numberBase: nextBase(numberBase) } });

  useEffect(() => {
    if (!isOpen) return;

    const currentStart = activeSelectionState.start ?? 0;
    const currentEnd = activeSelectionState.end ?? 0;
    const minSelection = Math.min(currentStart, currentEnd);
    const maxSelection = Math.max(currentStart, currentEnd);

    setFields({
      start: decimal(minSelection),
      end: decimal(maxSelection),
      length: decimal(Math.max(1, maxSelection - minSelection + 1)),
    });
  }, [isOpen, activeSelectionState.start, activeSelectionState.end]);

  useEscape(isOpen, onClose);

  if (!isOpen) return null;

  const handleApply = () => {
    const parsedStart = valueOf(fields.start);
    if (Number.isNaN(parsedStart) || parsedStart < 0) return;

    let parsedEnd = parsedStart;
    if (mode === 'range') {
      parsedEnd = valueOf(fields.end);
      if (Number.isNaN(parsedEnd) || parsedEnd < 0) return;
    } else {
      const parsedLength = valueOf(fields.length);
      if (Number.isNaN(parsedLength) || parsedLength < 1) return;
      parsedEnd = parsedStart + parsedLength - 1;
    }

    let resultStart = parsedStart;
    let resultEnd = parsedEnd;

    if (resultEnd < resultStart) {
      [resultStart, resultEnd] = [resultEnd, resultStart];
    }

    // 끝은 파일 끝까지만, 시작이 파일 밖이면 jump가 알림 (다른 자리를 고르지 않고 고쳐 적게 창을 남김)
    // (목록만 보고 있었으면 헥스 뷰어도 보이게)
    resultEnd = Math.min(resultEnd, fileSize - 1);
    jump(resultStart, resultEnd - resultStart + 1);
    if (resultStart < fileSize) onClose();
  };
  return (
    <SelectionModalOverlay onClick={onClose}>
      <SelectionModalBox
        role="dialog"
        aria-modal="true"
        aria-label={t('selectionEditor.title')}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && e.target instanceof HTMLInputElement)
            handleApply();
        }}
      >
        <SelectionModalHeader>
          <SelectionModalTitle>
            {t('selectionEditor.title')}
          </SelectionModalTitle>
          <Tooltip text={t('common.close')}>
            <SelectionModalClose
              type="button"
              aria-label={t('common.close')}
              onClick={onClose}
            >
              <XIcon width={14} height={14} />
            </SelectionModalClose>
          </Tooltip>
        </SelectionModalHeader>

        <SelectionModalBody>
          <SelectionModeGroup>
            <SelectionModeButton
              $active={mode === 'length'}
              aria-pressed={mode === 'length'}
              onClick={() => setMode('length')}
            >
              {t('selectionEditor.lengthMode')}
            </SelectionModeButton>
            <SelectionModeButton
              $active={mode === 'range'}
              aria-pressed={mode === 'range'}
              onClick={() => setMode('range')}
            >
              {t('selectionEditor.rangeMode')}
            </SelectionModeButton>
          </SelectionModeGroup>

          <SelectionModalGrid>
            <SelectionRow>
              <SelectionRowLabel>
                {t('selectionEditor.startOffset')}
              </SelectionRowLabel>
              <SelectionRowInput>
                <SelectionRadixButton onClick={toggleRadix}>
                  {radixLabel}
                </SelectionRadixButton>
                <SelectionModalInput {...input('start')} />
              </SelectionRowInput>
            </SelectionRow>

            {mode === 'range' ? (
              <SelectionRow>
                <SelectionRowLabel>
                  {t('selectionEditor.endOffset')}
                </SelectionRowLabel>
                <SelectionRowInput>
                  <SelectionRadixButton onClick={toggleRadix}>
                    {radixLabel}
                  </SelectionRadixButton>
                  <SelectionModalInput {...input('end')} />
                </SelectionRowInput>
              </SelectionRow>
            ) : (
              <SelectionRow>
                <SelectionRowLabel>
                  {t('selectionEditor.length')}
                </SelectionRowLabel>
                <SelectionRowInput>
                  <SelectionRadixButton onClick={toggleRadix}>
                    {radixLabel}
                  </SelectionRadixButton>
                  <SelectionModalInput {...input('length')} />
                </SelectionRowInput>
              </SelectionRow>
            )}
          </SelectionModalGrid>

          <SelectionModalActions>
            <SelectionModalButton type="button" onClick={handleApply}>
              {t('common.confirm')}
            </SelectionModalButton>
          </SelectionModalActions>
        </SelectionModalBody>
      </SelectionModalBox>
    </SelectionModalOverlay>
  );
};

export default React.memo(SelectionEditorModal);
