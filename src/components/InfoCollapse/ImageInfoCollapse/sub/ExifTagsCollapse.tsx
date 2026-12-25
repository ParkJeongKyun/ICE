'use client';

import React, { useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import { useJumpToOffset } from '@/hooks/useJumpToOffset';
import Collapse from '@/components/common/Collapse/Collapse';
import Tooltip from '@/components/common/Tooltip/Tooltip';
import ChevronRightIcon from '@/components/common/Icons/ChevronRightIcon';
import DoubleChevronsRightIcon from '@/components/common/Icons/DoubleChevronsRightIcon';
import {
  CellBodyDiv,
  CellHeaderDiv,
  ContentDiv,
  JumpButton,
  ThumbDiv,
  Thumbnail,
  NoDataMessage,
} from '../../InfoCollapse.styles';
import type { ExifRow } from '@/types';
import { formatOffset, getExifDate } from '@/utils/formatters';

const ExifTagsCollapse: React.FC = () => {
  const t = useTranslations();
  const { config } = useConfig();
  const { activeData } = useTab();
  const jump = useJumpToOffset();

  const tagInfos = activeData?.exifInfo?.tagInfos;
  const thumbnail = activeData?.exifInfo?.thumbnail;
  const baseOffset = activeData?.exifInfo?.baseOffset ?? 0;
  const fileSize = activeData?.file?.size ?? 0;

  const getExifTagLabel = useCallback(
    (tagMeta: string): { name: string; description: string } => {
      const tagKey = `exifTags.${tagMeta}`;
      if (t.has(tagKey)) {
        const translation = t.raw(tagKey);
        if (
          translation &&
          typeof translation === 'object' &&
          'name' in translation
        ) {
          return translation as { name: string; description: string };
        }
      }
      return { name: tagMeta, description: '' };
    },
    [t]
  );

  const getExifDataDisplay = useCallback(
    (tag: string, rawData: string): string => {
      const dateTags = ['DateTime', 'DateTimeOriginal', 'DateTimeDigitized'];
      if (dateTags.includes(tag)) {
        const shown = getExifDate(rawData, config.ui.dateFormat);
        if (shown) return shown;
      }

      // 날짜가 아니거나 변환에 실패한 경우 기존 로직 수행
      const tagKey = `exifExamples.${tag}`;
      if (t.has(tagKey)) {
        const examples = t.raw(tagKey);
        if (examples && typeof examples === 'object' && rawData in examples) {
          return (examples as Record<string, string>)[rawData];
        }
      }
      return rawData;
    },
    [t, config.ui.dateFormat]
  );

  const onJumpToAbsoluteOffset = (
    relativeOffset: number,
    length: number,
    tag: string
  ) =>
    jump(
      tag === 'ExifOffset' ? baseOffset : baseOffset + (relativeOffset || 0),
      length
    );

  const onJumpToRealDataOffset = useCallback(
    async (item: ExifRow) => {
      if (!activeData?.file) return;

      const entryOffset = item.offset ?? 0;
      const entryValueAddress = baseOffset + entryOffset;

      try {
        if (!item.isFar) {
          jump(entryValueAddress, item.length);
          return;
        }

        const file = activeData.file;
        if (entryValueAddress < 0 || entryValueAddress + 4 > file.size) return;

        const blob = file.slice(entryValueAddress, entryValueAddress + 4);
        const buffer = await blob.arrayBuffer();
        const dataView = new DataView(buffer);
        const isLittleEndian =
          activeData?.exifInfo?.byteOrder === 'LittleEndian' ||
          activeData?.exifInfo?.byteOrder === 'NativeEndian';
        const pointerValue = dataView.getUint32(0, isLittleEndian);
        const realDataAddress = baseOffset + pointerValue;

        jump(realDataAddress, item.length);
      } catch (e) {
        // ignore
      }
    },
    [jump, activeData, baseOffset]
  );
  const hasData = tagInfos && tagInfos.length > 0;

  return (
    <Collapse
      id="img-exif-tags"
      title={t('exifTagsInfo.title')}
      children={
        hasData ? (
          <>
            {tagInfos.map((item, index) => {
              const { name, description } = getExifTagLabel(item.tag);
              const displayData = getExifDataDisplay(item.tag, item.data);

              return (
                <ContentDiv key={`${index}-info`}>
                  <CellHeaderDiv>
                    <Tooltip text={`${item.tag}\n${description}`}>
                      {name}
                    </Tooltip>
                    {(() => {
                      const abs = baseOffset + (item.offset || 0);
                      const absValid =
                        typeof abs === 'number' && abs >= 0 && abs < fileSize;
                      const absStr = absValid
                        ? formatOffset(abs, config.ui.numberBase)
                        : '-';
                      const headerTooltip = absValid
                        ? t('exifTagsInfo.jumpToTag', {
                            target: absStr,
                            bytes: item.isFar ? 4 : item.length || 0,
                          })
                        : t('exifTagsInfo.jumpUnavailable');

                      return (
                        <Tooltip text={headerTooltip}>
                          <JumpButton
                            onClick={() =>
                              onJumpToAbsoluteOffset(
                                item?.offset ?? 0,
                                item.isFar ? 4 : (item?.length ?? 0),
                                item.tag
                              )
                            }
                            aria-label={headerTooltip}
                          >
                            <ChevronRightIcon />
                          </JumpButton>
                        </Tooltip>
                      );
                    })()}
                  </CellHeaderDiv>
                  <CellBodyDiv>
                    {thumbnail &&
                    !activeData?.exifInfo?.thumbnailMade &&
                    (item.tag === 'JPEGInterchangeFormat' ||
                      item.tag === 'ThumbJPEGInterchangeFormat') ? (
                      <ThumbDiv>
                        <Thumbnail src={thumbnail} />
                      </ThumbDiv>
                    ) : (
                      <Tooltip text={item.data}>
                        <div>{displayData}</div>
                      </Tooltip>
                    )}
                    {(() => {
                      const entryOffset = item.offset ?? 0;
                      const entryAddr = baseOffset + entryOffset;
                      const entryStr = formatOffset(
                        entryAddr,
                        config.ui.numberBase
                      );
                      const realTooltip = item.isFar
                        ? t('exifTagsInfo.jumpToPointerTarget')
                        : t('exifTagsInfo.jumpToData', {
                            target: entryStr,
                            bytes: item.length || 0,
                          });

                      return (
                        <Tooltip text={realTooltip}>
                          <JumpButton
                            onClick={() => onJumpToRealDataOffset(item)}
                            aria-label={realTooltip}
                          >
                            {item.isFar ? (
                              <DoubleChevronsRightIcon />
                            ) : (
                              <ChevronRightIcon />
                            )}
                          </JumpButton>
                        </Tooltip>
                      );
                    })()}
                  </CellBodyDiv>
                </ContentDiv>
              );
            })}
          </>
        ) : (
          <NoDataMessage>{t('common.noData')}</NoDataMessage>
        )
      }
      open
    />
  );
};

export default React.memo(ExifTagsCollapse);
