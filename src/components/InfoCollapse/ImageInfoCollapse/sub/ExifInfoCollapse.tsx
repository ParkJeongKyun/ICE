'use client';

import React, { useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import { useJumpToOffset } from '@/hooks/useJumpToOffset';
import Collapse from '@/components/common/Collapse/Collapse';
import Tooltip from '@/components/common/Tooltip/Tooltip';
import ChevronRightIcon from '@/components/common/Icons/ChevronRightIcon';
import {
  CellBodyDiv,
  CellHeaderDiv,
  ContentDiv,
  JumpButton,
  NoDataMessage,
} from '../../InfoCollapse.styles';
import { formatOffset } from '@/utils/formatters';

const ExifInfoCollapse: React.FC = () => {
  const t = useTranslations();
  const { config } = useConfig();
  const { activeData } = useTab();
  const jump = useJumpToOffset();
  const exifInfo = activeData?.exifInfo;
  const baseOffset = activeData?.exifInfo?.baseOffset;

  const getByteOrderLabel = useCallback(
    (byteOrder?: string): string => {
      if (!byteOrder) return '-';
      switch (byteOrder) {
        case 'LittleEndian':
          return t('exifInfo.littleEndian');
        case 'BigEndian':
          return t('exifInfo.bigEndian');
        case 'NativeEndian':
          return t('exifInfo.nativeEndian');
        default:
          return byteOrder;
      }
    },
    [t]
  );

  // 값이 없거나 숫자가 아니면 NaN: 파일 밖으로 보고 알림
  const base = Number(baseOffset ?? NaN);
  const onJumpToBaseOffset = (isByteOrder = false) =>
    jump(base, isByteOrder ? 2 : 1);
  const onJumpToFirstIfdOffset = () =>
    jump(base + Number(exifInfo?.firstIfdOffset ?? NaN));
  const onJumpToEndOffset = () => jump(Number(exifInfo?.endOffset ?? NaN));

  return (
    <Collapse
      id="img-exif-info"
      title={t('exifInfo.title')}
      children={
        exifInfo ? (
          <>
            <ContentDiv>
              <CellHeaderDiv>
                {t('exifInfo.byteOrder')}
                {typeof baseOffset === 'number' && (
                  <Tooltip
                    text={t('exifInfo.jumpToOffset', {
                      target: formatOffset(
                        Number(baseOffset),
                        config.ui.numberBase
                      ),
                      bytes: 2,
                    })}
                  >
                    <JumpButton
                      onClick={() => onJumpToBaseOffset(true)}
                      aria-label={t('exifInfo.jumpToOffset', {
                        target: formatOffset(
                          Number(baseOffset),
                          config.ui.numberBase
                        ),
                        bytes: 2,
                      })}
                    >
                      <ChevronRightIcon />
                    </JumpButton>
                  </Tooltip>
                )}
              </CellHeaderDiv>
              <CellBodyDiv>{getByteOrderLabel(exifInfo.byteOrder)}</CellBodyDiv>
            </ContentDiv>
            <ContentDiv>
              <CellHeaderDiv>
                {t('exifInfo.baseOffset')}
                {typeof baseOffset === 'number' && (
                  <Tooltip
                    text={t('exifInfo.jumpToOffset', {
                      target: formatOffset(
                        Number(baseOffset),
                        config.ui.numberBase
                      ),
                      bytes: 1,
                    })}
                  >
                    <JumpButton
                      onClick={() => onJumpToBaseOffset(false)}
                      aria-label={t('exifInfo.jumpToOffset', {
                        target: formatOffset(
                          Number(baseOffset),
                          config.ui.numberBase
                        ),
                        bytes: 1,
                      })}
                    >
                      <ChevronRightIcon />
                    </JumpButton>
                  </Tooltip>
                )}
              </CellHeaderDiv>
              <CellBodyDiv>{exifInfo.baseOffset ?? '-'}</CellBodyDiv>
            </ContentDiv>
            <ContentDiv>
              <CellHeaderDiv>
                {t('exifInfo.endOffset')}
                {typeof exifInfo.endOffset === 'number' && (
                  <Tooltip
                    text={t('exifInfo.jumpToOffset', {
                      target: formatOffset(
                        Number(exifInfo.endOffset),
                        config.ui.numberBase
                      ),
                      bytes: 1,
                    })}
                  >
                    <JumpButton
                      onClick={onJumpToEndOffset}
                      aria-label={t('exifInfo.jumpToOffset', {
                        target: formatOffset(
                          Number(exifInfo.endOffset),
                          config.ui.numberBase
                        ),
                        bytes: 1,
                      })}
                    >
                      <ChevronRightIcon />
                    </JumpButton>
                  </Tooltip>
                )}
              </CellHeaderDiv>
              <CellBodyDiv>{exifInfo.endOffset ?? '-'}</CellBodyDiv>
            </ContentDiv>
            <ContentDiv>
              <CellHeaderDiv>{t('exifInfo.dataSize')}</CellHeaderDiv>
              <CellBodyDiv>{exifInfo.dataSize ?? '-'}</CellBodyDiv>
            </ContentDiv>
            <ContentDiv>
              <CellHeaderDiv>
                {t('exifInfo.firstIfdOffset')}
                {typeof exifInfo.firstIfdOffset === 'number' && (
                  <Tooltip
                    text={t('exifInfo.jumpToOffset', {
                      target: formatOffset(
                        Number(baseOffset) + Number(exifInfo.firstIfdOffset),
                        config.ui.numberBase
                      ),
                      bytes: 1,
                    })}
                  >
                    <JumpButton
                      onClick={onJumpToFirstIfdOffset}
                      aria-label={t('exifInfo.jumpToOffset', {
                        target: formatOffset(
                          Number(baseOffset) + Number(exifInfo.firstIfdOffset),
                          config.ui.numberBase
                        ),
                        bytes: 1,
                      })}
                    >
                      <ChevronRightIcon />
                    </JumpButton>
                  </Tooltip>
                )}
              </CellHeaderDiv>
              <CellBodyDiv>{exifInfo.firstIfdOffset ?? '-'}</CellBodyDiv>
            </ContentDiv>
          </>
        ) : (
          <NoDataMessage>{t('common.noData')}</NoDataMessage>
        )
      }
      open
    />
  );
};

export default React.memo(ExifInfoCollapse);
