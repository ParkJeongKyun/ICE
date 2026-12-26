'use client';

import React, { useCallback, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import { useJumpToOffset } from '@/hooks/useJumpToOffset';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import { getOffsetPrefix } from '@/utils/formatters';
import { parseOffsetInput } from '@/utils/offsetUtils';
import { NavigatorContainer, NavigatorInput } from './OffsetNavigator.styles';
import SearchIcon from '@/components/common/Icons/SearchIcon';
import IconButton from '@/components/common/Btn/IconButton';

const OffsetNavigator: React.FC = () => {
  const t = useTranslations();
  const { config, updateConfig } = useConfig();
  const jump = useJumpToOffset();
  const { isEmpty } = useTab();
  const [inputValue, setInputValue] = useState('');

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      // 입력값을 현재 진법에 맞춰 필터링하는 로직 (기존 유지)
      let filtered: string;
      const base = config.ui.numberBase;
      if (base === 'hexadecimal') {
        filtered = e.target.value.replace(/[^0-9a-fA-F]/g, '');
      } else if (base === 'decimal') {
        filtered = e.target.value.replace(/[^0-9]/g, '');
      } else if (base === 'octal') {
        filtered = e.target.value.replace(/[^0-7]/g, '');
      } else {
        // 2진수
        filtered = e.target.value.replace(/[^0-1]/g, '');
      }
      setInputValue(filtered);
    },
    [config.ui.numberBase]
  );

  const navigate = () => {
    if (inputValue) jump(parseOffsetInput(inputValue, config.ui.numberBase));
  };

  const handleRadixChange = useCallback(() => {
    const bases = ['hexadecimal', 'decimal', 'octal', 'binary'] as const;
    const currentIndex = bases.indexOf(config.ui.numberBase);
    const nextIndex = (currentIndex + 1) % bases.length;
    updateConfig({ ui: { ...config.ui, numberBase: bases[nextIndex] } });
    setInputValue('');
  }, [config.ui, updateConfig]);

  if (isEmpty) return null;

  const radixLabel = getOffsetPrefix(config.ui.numberBase);
  const placeholder =
    config.ui.numberBase === 'hexadecimal'
      ? t('offsetNavigator.hexPlaceholder')
      : config.ui.numberBase === 'decimal'
        ? t('offsetNavigator.decPlaceholder')
        : config.ui.numberBase === 'octal'
          ? t('offsetNavigator.octPlaceholder')
          : t('offsetNavigator.binPlaceholder');

  return (
    <NavigatorContainer>
      <IconButton
        label={t('offsetNavigator.radixTooltip')}
        onClick={handleRadixChange}
      >
        {radixLabel}
      </IconButton>
      <NavigatorInput
        value={inputValue}
        onChange={handleInputChange}
        onKeyDown={(e) => e.key === 'Enter' && navigate()}
        placeholder={placeholder}
      />
      <IconButton
        label={t('offsetNavigator.navigateTooltip')}
        disabled={!inputValue}
        onClick={navigate}
      >
        <SearchIcon width={16} height={16} />
      </IconButton>
    </NavigatorContainer>
  );
};

export default React.memo(OffsetNavigator);
