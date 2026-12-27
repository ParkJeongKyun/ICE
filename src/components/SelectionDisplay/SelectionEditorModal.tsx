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
  SelectionHint,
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
import { useDialogFocus } from '@/hooks/useDialogFocus';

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
  const box = useDialogFocus<HTMLDivElement>(isOpen);

  if (!isOpen) return null;

  /** 적은 값이 가리키는 범위, 그대로 고를 수 없으면 이유 */
  const range = (() => {
    const start = valueOf(fields.start);
    const other = valueOf(mode === 'range' ? fields.end : fields.length);
    if (Number.isNaN(start) || start < 0 || Number.isNaN(other) || other < 0)
      return { problem: 'invalid' as const };
    if (mode === 'length' && other < 1) return { problem: 'empty' as const };
    let from = start;
    let to = mode === 'range' ? other : start + other - 1;
    if (to < from) [from, to] = [to, from];
    // 시작이 파일 밖이면 다른 자리를 고르지 않음 (고쳐 적게 창을 남김)
    if (from >= fileSize) return { problem: 'outside' as const };
    // 끝은 파일 끝까지만 (그렇게 줄였다고 알림)
    return { from, to: Math.min(to, fileSize - 1), cut: to > fileSize - 1 };
  })();
  const hint =
    'problem' in range
      ? t(`selectionEditor.${range.problem}`)
      : range.cut
        ? t('selectionEditor.cut')
        : '';

  const handleApply = () => {
    if ('problem' in range) return;
    // (목록만 보고 있었으면 헥스 뷰어도 보이게)
    jump(range.from, range.to - range.from + 1);
    onClose();
  };
  return (
    <SelectionModalOverlay onClick={onClose}>
      <SelectionModalBox
        ref={box}
        tabIndex={-1}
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
                <SelectionRadixButton
                  title={t('selectionEditor.radixTooltip')}
                  onClick={toggleRadix}
                >
                  {radixLabel}
                </SelectionRadixButton>
                <SelectionModalInput
                  {...input('start')}
                  aria-label={t('selectionEditor.startOffset')}
                  data-autofocus
                />
              </SelectionRowInput>
            </SelectionRow>

            {mode === 'range' ? (
              <SelectionRow>
                <SelectionRowLabel>
                  {t('selectionEditor.endOffset')}
                </SelectionRowLabel>
                <SelectionRowInput>
                  <SelectionRadixButton
                    title={t('selectionEditor.radixTooltip')}
                    onClick={toggleRadix}
                  >
                    {radixLabel}
                  </SelectionRadixButton>
                  <SelectionModalInput
                    {...input('end')}
                    aria-label={t('selectionEditor.endOffset')}
                  />
                </SelectionRowInput>
              </SelectionRow>
            ) : (
              <SelectionRow>
                <SelectionRowLabel>
                  {t('selectionEditor.length')}
                </SelectionRowLabel>
                <SelectionRowInput>
                  <SelectionRadixButton
                    title={t('selectionEditor.radixTooltip')}
                    onClick={toggleRadix}
                  >
                    {radixLabel}
                  </SelectionRadixButton>
                  <SelectionModalInput
                    {...input('length')}
                    aria-label={t('selectionEditor.length')}
                  />
                </SelectionRowInput>
              </SelectionRow>
            )}
          </SelectionModalGrid>

          <SelectionHint role="status" $bad={'problem' in range}>
            {hint}
          </SelectionHint>
          <SelectionModalActions>
            <SelectionModalButton
              type="button"
              disabled={'problem' in range}
              onClick={handleApply}
            >
              {t('common.confirm')}
            </SelectionModalButton>
          </SelectionModalActions>
        </SelectionModalBody>
      </SelectionModalBox>
    </SelectionModalOverlay>
  );
};

export default React.memo(SelectionEditorModal);
