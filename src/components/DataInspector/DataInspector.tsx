'use client';
import Collapse from '@/components/common/Collapse/Collapse';
import React, { useCallback, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import {
  CellBodyDiv,
  CellHeaderDiv,
  ContentDiv,
  EndianRadioGroup,
  EndianButton,
  SectionDiv,
  NotSelectedDiv,
  JumpButton,
} from './DataInspector.styles';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import { useSelection } from '@/contexts/TabDataContext/TabDataContext';
import { useJumpToOffset } from '@/hooks/useJumpToOffset';
import Tooltip from '@/components/common/Tooltip/Tooltip';
import ChevronRightIcon from '@/components/common/Icons/ChevronRightIcon';
import DoubleChevronsRightIcon from '@/components/common/Icons/DoubleChevronsRightIcon';
import {
  bytesToUnsigned,
  bytesToSigned,
  bytesToFloat32,
  bytesToFloat64,
  firstUtf8,
  firstUtf16,
  bytesToBin,
  bytesToBase64,
  decodeULEB128,
  decodeSLEB128,
  bytesToOLETIME,
  bytesToFILETIME,
  bytesToDOSDate,
  bytesToDOSTime,
  bytesToDOSDateTime,
  bytesToTimeT32,
  bytesToTimeT64,
  bytesToGUID,
} from '@/utils/dataInspector';
import { byteToChar } from '@/utils/encoding';
import { formatOffset } from '@/utils/formatters';

/** 선택이 없을 때의 빈 바이트 (그릴 때마다 새로 만들면 값 계산이 매번 다시 돌아감) */
const NO_BYTES = new Uint8Array();

const DataInspector: React.FC = () => {
  const t = useTranslations();
  const { config } = useConfig();
  const jump = useJumpToOffset();
  const { activeData } = useTab();
  const { activeSelectionState } = useSelection();
  const [endian, setEndian] = useState<'le' | 'be'>('le');

  const bytes = activeSelectionState?.selectedBytes ?? NO_BYTES;

  const fileSize = activeData?.file.size ?? 0;

  // 고른 곳의 시작(없으면 커서)에서 상대 위치로
  const start = activeSelectionState?.start ?? activeSelectionState?.cursor;
  const handleJumpToOffset = useCallback(
    (offset: number) => jump((start ?? 0) + offset),
    [jump, start]
  );

  const info = useMemo(() => {
    if (!bytes || bytes.length === 0) return null;

    const le = endian === 'le';
    const { dateFormat, timeZone } = config.ui;
    /** 앞의 size바이트로 계산, 모자라면 - */
    const from = (size: number, value: (b: Uint8Array) => string) =>
      bytes.length >= size ? value(bytes.slice(0, size)) : '-';
    const type = (key: string) => t(`dataInspector.dataTypes.${key}`);

    const integers = [
      ...[1, 2, 3, 4, 8].flatMap((size) => [
        {
          label: type(`uint${size * 8}`),
          value: from(size, (b) => `${bytesToUnsigned(b, size, le)}`),
        },
        {
          label: type(`int${size * 8}`),
          value: from(size, (b) => `${bytesToSigned(b, size, le)}`),
        },
      ]),
      { label: type('uleb128'), value: decodeULEB128(bytes) },
      { label: type('sleb128'), value: decodeSLEB128(bytes) },
    ];
    const float = (value: number | null) => value?.toExponential() ?? '-';

    return {
      integers,
      float32: float(bytesToFloat32(bytes, le)),
      float64: float(bytesToFloat64(bytes, le)),
      ascii: byteToChar(bytes[0], 'ascii'),
      utf8: firstUtf8(bytes),
      utf16: firstUtf16(bytes, le),
      bin: bytesToBin(bytes.slice(0, 1)),
      base64: bytesToBase64(bytes.slice(0, 3)),
      oletime: bytesToOLETIME(bytes, le, dateFormat),
      filetime: bytesToFILETIME(bytes, le, dateFormat, timeZone),
      dosdate: bytesToDOSDate(bytes, le, dateFormat),
      dostime: bytesToDOSTime(bytes, le),
      dosdatetime: bytesToDOSDateTime(bytes, le, dateFormat),
      timet32: bytesToTimeT32(bytes, le, dateFormat, timeZone),
      timet64: bytesToTimeT64(bytes, le, dateFormat, timeZone),
      guid: bytesToGUID(bytes, le),
    };
    // 날짜 형식·시간대 (설정)·언어가 바뀌어도 다시 계산 (빠져 있으면 다른 바이트를 고를 때까지 예전 형식으로 보임)
  }, [bytes, endian, config.ui, t]);

  return (
    <Collapse
      title={t('dataInspector.title')}
      children={
        <>
          {/* 엔디안 선택 탭 */}
          <EndianRadioGroup>
            <Tooltip text={t('dataInspector.littleEndianTooltip')}>
              <EndianButton
                $active={endian === 'le'}
                aria-pressed={endian === 'le'}
                onClick={() => setEndian('le')}
              >
                {t('dataInspector.littleEndian')}
              </EndianButton>
            </Tooltip>
            <Tooltip text={t('dataInspector.bigEndianTooltip')}>
              <EndianButton
                $active={endian === 'be'}
                aria-pressed={endian === 'be'}
                onClick={() => setEndian('be')}
              >
                {t('dataInspector.bigEndian')}
              </EndianButton>
            </Tooltip>
          </EndianRadioGroup>
          {bytes.length === 0 ? (
            <NotSelectedDiv>{t('dataInspector.noSelection')}</NotSelectedDiv>
          ) : (
            <>
              <SectionDiv>
                {info?.integers.map((item) => {
                  const numValue = parseInt(item.value, 10);
                  const isValidNumber = item.value !== '-' && !isNaN(numValue);

                  if (!isValidNumber) {
                    return (
                      <ContentDiv key={item.label}>
                        <CellHeaderDiv>{item.label}</CellHeaderDiv>
                        <CellBodyDiv>
                          <span>{item.value}</span>
                        </CellBodyDiv>
                      </ContentDiv>
                    );
                  }

                  const targetOffset =
                    activeSelectionState?.start !== null
                      ? activeSelectionState.start + numValue
                      : null;
                  const canJumpRelative =
                    activeSelectionState?.start !== null &&
                    numValue !== 0 &&
                    targetOffset !== null &&
                    targetOffset >= 0 &&
                    targetOffset < fileSize;
                  const canJumpAbsolute = numValue >= 0 && numValue < fileSize;

                  return (
                    <ContentDiv key={item.label}>
                      <CellHeaderDiv>
                        {item.label}
                        {canJumpRelative && (
                          <Tooltip
                            text={t('dataInspector.relativeJumpTooltip', {
                              current: formatOffset(
                                activeSelectionState?.start || 0,
                                config.ui.numberBase
                              ),
                              operator: numValue >= 0 ? '+' : '',
                              value: item.value,
                              target: formatOffset(
                                targetOffset!,
                                config.ui.numberBase
                              ),
                            })}
                          >
                            <JumpButton
                              onClick={() => handleJumpToOffset(numValue)}
                              aria-label={t('dataInspector.jumpRelative')}
                            >
                              <DoubleChevronsRightIcon width={14} height={14} />
                            </JumpButton>
                          </Tooltip>
                        )}
                      </CellHeaderDiv>
                      <CellBodyDiv>
                        <span>{item.value}</span>
                        {canJumpAbsolute && (
                          <Tooltip
                            text={t('dataInspector.absoluteJumpTooltip', {
                              target: formatOffset(
                                numValue,
                                config.ui.numberBase
                              ),
                              targetDec: numValue,
                            })}
                          >
                            <JumpButton
                              onClick={() => jump(numValue)}
                              aria-label={t('dataInspector.jumpAbsolute')}
                            >
                              <ChevronRightIcon width={14} height={14} />
                            </JumpButton>
                          </Tooltip>
                        )}
                      </CellBodyDiv>
                    </ContentDiv>
                  );
                })}
              </SectionDiv>
              <SectionDiv>
                <ContentDiv>
                  <CellHeaderDiv>
                    {t('dataInspector.dataTypes.float32')}
                  </CellHeaderDiv>
                  <CellBodyDiv>{info?.float32}</CellBodyDiv>
                </ContentDiv>
                <ContentDiv>
                  <CellHeaderDiv>
                    {t('dataInspector.dataTypes.float64')}
                  </CellHeaderDiv>
                  <CellBodyDiv>{info?.float64}</CellBodyDiv>
                </ContentDiv>
              </SectionDiv>
              <SectionDiv>
                <ContentDiv>
                  <CellHeaderDiv>
                    {t('dataInspector.dataTypes.binary')}
                  </CellHeaderDiv>
                  <CellBodyDiv>{info?.bin}</CellBodyDiv>
                </ContentDiv>
                <ContentDiv>
                  <CellHeaderDiv>
                    {t('dataInspector.dataTypes.base64')}
                  </CellHeaderDiv>
                  <CellBodyDiv>{info?.base64}</CellBodyDiv>
                </ContentDiv>
              </SectionDiv>
              <SectionDiv>
                <ContentDiv>
                  <CellHeaderDiv>
                    {t('dataInspector.dataTypes.ascii')}
                  </CellHeaderDiv>
                  <CellBodyDiv>{info?.ascii}</CellBodyDiv>
                </ContentDiv>
                <ContentDiv>
                  <CellHeaderDiv>
                    {t('dataInspector.dataTypes.utf8')}
                  </CellHeaderDiv>
                  <CellBodyDiv>{info?.utf8}</CellBodyDiv>
                </ContentDiv>
                <ContentDiv>
                  <CellHeaderDiv>
                    {t('dataInspector.dataTypes.utf16')}
                  </CellHeaderDiv>
                  <CellBodyDiv>{info?.utf16}</CellBodyDiv>
                </ContentDiv>
              </SectionDiv>
              <SectionDiv>
                <ContentDiv>
                  <CellHeaderDiv>
                    {t('dataInspector.dataTypes.oletime')}
                  </CellHeaderDiv>
                  <CellBodyDiv>{info?.oletime}</CellBodyDiv>
                </ContentDiv>
                <ContentDiv>
                  <CellHeaderDiv>
                    {t('dataInspector.dataTypes.filetime')}
                  </CellHeaderDiv>
                  <CellBodyDiv>{info?.filetime}</CellBodyDiv>
                </ContentDiv>
                <ContentDiv>
                  <CellHeaderDiv>
                    {t('dataInspector.dataTypes.dosDate')}
                  </CellHeaderDiv>
                  <CellBodyDiv>{info?.dosdate}</CellBodyDiv>
                </ContentDiv>
                <ContentDiv>
                  <CellHeaderDiv>
                    {t('dataInspector.dataTypes.dosTime')}
                  </CellHeaderDiv>
                  <CellBodyDiv>{info?.dostime}</CellBodyDiv>
                </ContentDiv>
                <ContentDiv>
                  <CellHeaderDiv>
                    {t('dataInspector.dataTypes.dosDateTime')}
                  </CellHeaderDiv>
                  <CellBodyDiv>{info?.dosdatetime}</CellBodyDiv>
                </ContentDiv>
                <ContentDiv>
                  <CellHeaderDiv>
                    {t('dataInspector.dataTypes.timeT32')}
                  </CellHeaderDiv>
                  <CellBodyDiv>{info?.timet32}</CellBodyDiv>
                </ContentDiv>
                <ContentDiv>
                  <CellHeaderDiv>
                    {t('dataInspector.dataTypes.timeT64')}
                  </CellHeaderDiv>
                  <CellBodyDiv>{info?.timet64}</CellBodyDiv>
                </ContentDiv>
              </SectionDiv>
              <SectionDiv>
                <ContentDiv>
                  <CellHeaderDiv>
                    {t('dataInspector.dataTypes.guid')}
                  </CellHeaderDiv>
                  <CellBodyDiv>{info?.guid}</CellBodyDiv>
                </ContentDiv>
              </SectionDiv>
            </>
          )}
        </>
      }
      open
    />
  );
};

export default React.memo(DataInspector);
