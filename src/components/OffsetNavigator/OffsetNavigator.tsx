'use client';

import React, { useCallback, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import { useJumpToOffset } from '@/hooks/useJumpToOffset';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import { getOffsetPrefix } from '@/utils/formatters';
import {
  cleanDigits,
  inBase,
  nextBase,
  parseOffsetInput,
  type OffsetText,
} from '@/utils/offsetUtils';
import { NavigatorContainer, NavigatorInput } from './OffsetNavigator.styles';
import SearchIcon from '@/components/common/Icons/SearchIcon';
import IconButton from '@/components/common/Btn/IconButton';

const OffsetNavigator: React.FC = () => {
  const t = useTranslations();
  const { config, updateConfig } = useConfig();
  const jump = useJumpToOffset();
  const { isEmpty } = useTab();
  // 진법은 설정이나 선택 편집 창에서도 바뀌므로, 적은 값을 지금 진법으로 옮겨 보임
  const [typed, setTyped] = useState<OffsetText>({
    text: '',
    base: 'hexadecimal',
  });
  const inputValue = inBase(typed, config.ui.numberBase);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const base = config.ui.numberBase;
      setTyped({ text: cleanDigits(e.target.value, base), base });
    },
    [config.ui.numberBase]
  );

  const navigate = () => {
    if (inputValue) jump(parseOffsetInput(inputValue, config.ui.numberBase));
  };

  const handleRadixChange = useCallback(() => {
    updateConfig({ ui: { numberBase: nextBase(config.ui.numberBase) } });
  }, [config.ui.numberBase, updateConfig]);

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
        disabled={isEmpty}
        value={inputValue}
        onChange={handleInputChange}
        onKeyDown={(e) => e.key === 'Enter' && navigate()}
        placeholder={placeholder}
      />
      <IconButton
        label={t('offsetNavigator.navigateTooltip')}
        disabled={isEmpty || !inputValue}
        onClick={navigate}
      >
        <SearchIcon width={16} height={16} />
      </IconButton>
    </NavigatorContainer>
  );
};

export default React.memo(OffsetNavigator);
