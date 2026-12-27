'use client';

import React, { useMemo, useState } from 'react';
import styled from 'styled-components';
import { useTranslations } from 'next-intl';
import Collapse from '@/components/common/Collapse/Collapse';
import eventBus from '@/types/eventBus';
import { copyText } from '@/utils/copyText';
import { parseHexInput } from '@/utils/hexInput';

type ConvertMode = 'base64' | 'hex';

const DataConverter: React.FC = () => {
  const t = useTranslations();
  const [inputValue, setInputValue] = useState('');
  // lossy: 디코딩 결과에 UTF-8 글이 아닌 바이트가 있었음
  const [{ text: outputValue, lossy }, setOutput] = useState({
    text: '',
    lossy: false,
  });
  const setOutputValue = (text: string, lossy = false) =>
    setOutput({ text, lossy });
  const [mode, setMode] = useState<ConvertMode>('base64');

  const canEncode = useMemo(() => inputValue.length > 0, [inputValue]);
  const canDecode = useMemo(() => inputValue.trim().length > 0, [inputValue]);

  const normalizeBase64Input = (value: string): string | null => {
    const withoutWhitespace = value.replace(/\s+/g, '');
    const withoutDataUrlPrefix = withoutWhitespace.replace(
      /^data:.*?;base64,/i,
      ''
    );
    const base64 = withoutDataUrlPrefix.replace(/-/g, '+').replace(/_/g, '/');

    // Only allow canonical Base64 characters and '=' padding at the end.
    if (!/^[A-Za-z0-9+/]*={0,2}$/.test(base64)) {
      return null;
    }
    if (base64.length % 4 === 1) {
      return null;
    }
    const paddingNeeded = (4 - (base64.length % 4)) % 4;
    return base64 + '='.repeat(paddingNeeded);
  };

  /** 디코딩한 바이트를 글로: UTF-8 글이 아니면 그렇다고 알림 (�로 바뀐 것을 원래 값으로 알지 않게) */
  const showDecoded = (bytes: Uint8Array) => {
    try {
      // BOM도 바이트이므로 버리지 않음 (다시 인코딩하면 같은 바이트가 되게)
      setOutputValue(
        new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes)
      );
    } catch {
      setOutputValue(
        new TextDecoder('utf-8', { ignoreBOM: true }).decode(bytes),
        true
      );
    }
  };

  // Base64 encode/decode
  const handleBase64 = (type: 'encode' | 'decode') => {
    try {
      if (type === 'encode') {
        const bytes = new TextEncoder().encode(inputValue);
        // 한 번에 넘길 수 있는 인자 수에 한계가 있어 한 글자씩
        let binString = '';
        for (const b of bytes) binString += String.fromCharCode(b);
        setOutputValue(window.btoa(binString));
      } else {
        const normalized = normalizeBase64Input(inputValue);
        if (!normalized) throw new Error('Invalid Base64');
        const binString = window.atob(normalized);
        const bytes = Uint8Array.from(binString, (m) => m.charCodeAt(0));
        showDecoded(bytes);
      }
    } catch (e) {
      showError(type === 'encode' ? 'CONVERT_ENCODE' : 'CONVERT_DECODE');
    }
  };

  // Hex encode/decode
  const handleHex = (type: 'encode' | 'decode') => {
    try {
      if (type === 'encode') {
        const hex = Array.from(new TextEncoder().encode(inputValue))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join(' ');
        setOutputValue(hex.toUpperCase());
      } else {
        const bytes = parseHexInput(inputValue);
        if (!bytes) throw new Error('Invalid Hex');
        showDecoded(bytes);
      }
    } catch (e) {
      showError(type === 'encode' ? 'CONVERT_ENCODE' : 'CONVERT_DECODE');
    }
  };

  const showError = (code: string) => {
    eventBus.emit('toast', { code: `${code}_FAILED` });
    setOutputValue('');
  };

  // Unified convert handler
  const onConvert = (type: 'encode' | 'decode') => {
    if (mode === 'base64') handleBase64(type);
    if (mode === 'hex') handleHex(type);
    // URL 등 추가 가능
  };

  const swapValues = () => {
    setInputValue(outputValue);
    setOutputValue(inputValue);
  };

  const clearValues = () => {
    setInputValue('');
    setOutputValue('');
  };

  const copyOutput = () => {
    if (outputValue) void copyText(outputValue);
  };

  return (
    <Collapse title={t('dataConverter.title')} open>
      <Wrapper>
        <ModeSelector>
          {(['base64', 'hex'] as const).map((m) => (
            <ModeButton
              key={m}
              $active={mode === m}
              onClick={() => {
                setMode(m);
                setOutputValue('');
              }}
            >
              {m.toUpperCase()}
            </ModeButton>
          ))}
        </ModeSelector>

        <TextArea
          value={inputValue}
          onChange={(event) => setInputValue(event.target.value)}
          placeholder={t('dataConverter.inputPlaceholder')}
          rows={4}
        />

        <ButtonRow>
          <ActionButton
            onClick={() => onConvert('encode')}
            disabled={!canEncode}
          >
            {t('dataConverter.encode')}
          </ActionButton>
          <ActionButton
            onClick={() => onConvert('decode')}
            disabled={!canDecode}
          >
            {t('dataConverter.decode')}
          </ActionButton>
          <ActionButton
            onClick={swapValues}
            // �로 바뀐 글은 원래 바이트가 아니므로 입력으로 옮기지 않음
            disabled={(!inputValue && !outputValue) || lossy}
          >
            {t('dataConverter.swap')}
          </ActionButton>
          <ActionButton
            onClick={clearValues}
            disabled={!inputValue && !outputValue}
          >
            {t('dataConverter.clear')}
          </ActionButton>
        </ButtonRow>

        <OutputHeader>
          <OutputTitle>{t('dataConverter.output')}</OutputTitle>
          <CopyButton onClick={copyOutput} disabled={!outputValue}>
            {t('common.copy')}
          </CopyButton>
        </OutputHeader>

        <OutputArea aria-live="polite">
          {outputValue || t('common.noData')}
        </OutputArea>
        {lossy && !!outputValue && (
          <LossyNote role="status">{t('dataConverter.notText')}</LossyNote>
        )}
      </Wrapper>
    </Collapse>
  );
};
const LossyNote = styled.div`
  margin-top: 4px;
  font-size: 0.68rem;
  text-align: left;
  color: var(--ice-main-color-warning);
`;

const ModeSelector = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 4px;
`;

const ModeButton = styled.button<{ $active: boolean }>`
  font-size: 0.65rem;
  font-weight: 700;
  color: ${(props) =>
    props.$active ? 'var(--ice-main-color)' : 'var(--main-color-reverse)'};
  border-bottom: 2px solid
    ${(props) => (props.$active ? 'var(--ice-main-color)' : 'transparent')};
  padding: 2px 4px;
  background: transparent;
  cursor: pointer;
  border-top: none;
  border-left: none;
  border-right: none;
`;

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const OutputTitle = styled.div`
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--main-color);
`;

const TextArea = styled.textarea`
  width: 100%;
  min-height: 84px;
  padding: 8px;
  border: 1px solid var(--main-line-color);
  border-radius: 4px;
  background: transparent;
  color: var(--main-color);
  font-size: 0.7rem;
  line-height: 1.5;
  resize: vertical;
  box-sizing: border-box;

  &::placeholder {
    color: var(--main-color-reverse);
    opacity: 0.8;
  }

  &:focus {
    outline: none;
    border-color: var(--ice-main-color);
  }
`;

const ButtonRow = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 4px;
`;

const ActionButton = styled.button`
  padding: 4px 6px;
  border: 1px solid var(--main-line-color);
  border-radius: 4px;
  background: transparent;
  color: var(--main-color);
  font-size: 0.68rem;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover:not(:disabled) {
    border-color: var(--ice-main-color);
    color: var(--ice-main-color);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const OutputHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 2px;
`;

const CopyButton = styled.button`
  padding: 2px 6px;
  border: 1px solid var(--main-line-color);
  border-radius: 4px;
  background: transparent;
  color: var(--main-color);
  font-size: 0.65rem;
  cursor: pointer;

  &:hover:not(:disabled) {
    border-color: var(--ice-main-color);
    color: var(--ice-main-color);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const OutputArea = styled.pre`
  margin: 0;
  padding: 8px;
  border: 1px solid var(--main-line-color);
  border-radius: 4px;
  background: transparent;
  color: var(--main-color);
  font-size: 0.68rem;
  line-height: 1.5;
  white-space: pre-wrap;
  word-break: break-all;
  min-height: 72px;
  overflow: auto;
  resize: vertical;
  box-sizing: border-box;
`;

export default React.memo(DataConverter);
