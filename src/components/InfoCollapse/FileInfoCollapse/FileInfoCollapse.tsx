'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import Collapse from '@/components/common/Collapse/Collapse';
import Tooltip from '@/components/common/Tooltip/Tooltip';
import {
  AnalyzerBadge,
  AnalyzerBadgeContainer,
  CellBodyDiv,
  CellHeaderDiv,
  ContentDiv,
  NoDataMessage,
  VerifyResult,
} from '../InfoCollapse.styles';
import { getBytes } from '@/utils/formatters';
import {
  accessedDate,
  createdBeforeName,
  entryDate,
  entryTimes,
  ewfDetails,
  mftNumber,
  contentHints,
} from '@/utils/diskImage';
import { useDisk } from '@/contexts/DiskContext/DiskContext';
import EwfVerify from './EwfVerify';

const FileInfoCollapse: React.FC = () => {
  const t = useTranslations();
  const { config } = useConfig();
  const { activeData } = useTab();
  const fileInfo = activeData?.fileInfo;
  const engines = activeData?.engines;
  const source = activeData?.diskSource;
  const recovery = source
    ? contentHints(source.entry, (key) => t(`diskExplorer.${key}`))
    : [];
  const { imageFor } = useDisk();
  const file = activeData?.file;

  // 이 탭이 탐색기에 추가한 이미지 파일 자체인지 (안에서 연 파일은 diskSource로 따로 보임)
  const explorerImage = imageFor({ file });
  // 탐색기에 연 E01이면 취득할 때 기록한 정보 (사건 번호, 조사관, MD5…)
  const evidence = ewfDetails(explorerImage?.info?.info);

  // FAT에서 꺼낸 파일의 시각은 시간대가 없음 (그 밖에는 고른 시간대로)
  const noZone = !!source?.entry.local;
  const date = (ms: number, format = entryDate) =>
    format(ms, config.ui, noZone) +
    (noZone ? ` (${t('diskExplorer.noTimeZone')})` : '');

  // 분석 상태: 완료면 찾은 정보가 있는지까지 (탭을 열 때 알림 대신 여기에 보임)
  const found =
    !!activeData?.exifInfo ||
    !!activeData?.textChunkData ||
    !!activeData?.peData;
  const analysisKey = {
    done: found ? 'analysisDone' : 'analysisEmpty',
    failed: 'analysisFailed',
    unsupported: 'analysisUnsupported',
    off: 'analysisOff',
    engineOff: 'analysisEngineOff',
    loading: 'analysisLoading',
  }[activeData?.analysis ?? 'done'];

  const analyzers = [
    { key: 'Core', active: !!engines?.core },
    { key: 'Image', active: !!engines?.image },
    { key: 'Pe', active: !!engines?.pe },
    { key: 'Apk', active: false },
    { key: 'Elf', active: false },
  ];

  return (
    <Collapse
      id="file-info"
      title={t('fileInfo.title')}
      children={
        fileInfo ? (
          <>
            <ContentDiv>
              <CellHeaderDiv>{t('fileInfo.fileName')}</CellHeaderDiv>
              <CellBodyDiv>{fileInfo.name}</CellBodyDiv>
            </ContentDiv>
            <ContentDiv>
              <CellHeaderDiv>{t('fileInfo.lastModified')}</CellHeaderDiv>
              <CellBodyDiv>
                {fileInfo.lastModified === undefined
                  ? '-'
                  : date(fileInfo.lastModified)}
              </CellBodyDiv>
            </ContentDiv>
            <ContentDiv>
              <CellHeaderDiv>{t('fileInfo.size')}</CellHeaderDiv>
              <CellBodyDiv>{getBytes(fileInfo.size)}</CellBodyDiv>
            </ContentDiv>
            <ContentDiv>
              <CellHeaderDiv>
                <Tooltip text={t('fileInfo.mimeTypeMessage')}>
                  {t('fileInfo.mimeType')}
                </Tooltip>
              </CellHeaderDiv>
              <CellBodyDiv>{fileInfo.mimeType || '-'}</CellBodyDiv>
            </ContentDiv>
            <ContentDiv>
              <CellHeaderDiv>
                <Tooltip text={t('fileInfo.appropriateExtensionMessage')}>
                  {t('fileInfo.appropriateExtension')}
                </Tooltip>
              </CellHeaderDiv>
              <CellBodyDiv>{fileInfo.extension || '-'}</CellBodyDiv>
            </ContentDiv>
            <ContentDiv>
              <CellHeaderDiv>
                <Tooltip text={t('fileInfo.analyzers')}>
                  {t('fileInfo.analyzers')}
                </Tooltip>
              </CellHeaderDiv>
              <CellBodyDiv>
                <AnalyzerBadgeContainer>
                  {analyzers.map((analyzer) => (
                    <Tooltip
                      key={analyzer.key}
                      text={t(`analyzers.analyzer${analyzer.key}Desc`)}
                    >
                      <AnalyzerBadge $active={analyzer.active}>
                        {t(`analyzers.analyzer${analyzer.key}`)}
                      </AnalyzerBadge>
                    </Tooltip>
                  ))}
                </AnalyzerBadgeContainer>
              </CellBodyDiv>
            </ContentDiv>
            {activeData?.analysis && (
              <ContentDiv>
                <CellHeaderDiv>{t('fileInfo.analysis')}</CellHeaderDiv>
                <CellBodyDiv>{t(`fileInfo.${analysisKey}`)}</CellBodyDiv>
              </ContentDiv>
            )}
            {source && (
              <>
                <ContentDiv>
                  <CellHeaderDiv>{t('diskExplorer.pathInImage')}</CellHeaderDiv>
                  <CellBodyDiv>
                    {source.entry.path}
                    {source.entry.deleted && ` (${t('diskExplorer.deleted')})`}
                  </CellBodyDiv>
                </ContentDiv>
                {recovery.length > 0 && (
                  <ContentDiv>
                    <CellHeaderDiv>{t('diskExplorer.recovery')}</CellHeaderDiv>
                    <CellBodyDiv>
                      <VerifyResult $bad>{recovery.join(' ')}</VerifyResult>
                    </CellBodyDiv>
                  </ContentDiv>
                )}
                {source.entry.encrypted && (
                  <ContentDiv>
                    <CellHeaderDiv>
                      {t('diskExplorer.encryption')}
                    </CellHeaderDiv>
                    <CellBodyDiv>
                      <VerifyResult $bad>
                        {t('diskExplorer.encryptedHint')}
                      </VerifyResult>
                    </CellBodyDiv>
                  </ContentDiv>
                )}
                {/* 수정 시각은 위에 이미 있음 */}
                {entryTimes(source.entry)
                  .filter(({ key }) => key !== 'modified')
                  .map(({ key, ms }) => (
                    <ContentDiv key={key}>
                      <CellHeaderDiv>{t(`diskExplorer.${key}`)}</CellHeaderDiv>
                      <CellBodyDiv>
                        {date(
                          ms,
                          key === 'accessed' ? accessedDate : entryDate
                        )}
                      </CellBodyDiv>
                    </ContentDiv>
                  ))}
                {createdBeforeName(source.entry) && (
                  <ContentDiv>
                    <CellHeaderDiv>{t('diskExplorer.timeCheck')}</CellHeaderDiv>
                    <CellBodyDiv>{t('diskExplorer.timeCheckHint')}</CellBodyDiv>
                  </ContentDiv>
                )}
                {(['link', 'owner'] as const).map(
                  (key) =>
                    source.entry[key] && (
                      <ContentDiv key={key}>
                        <CellHeaderDiv>
                          {t(`diskExplorer.${key}`)}
                        </CellHeaderDiv>
                        <CellBodyDiv>{source.entry[key]}</CellBodyDiv>
                      </ContentDiv>
                    )
                )}
                {source.entry.id && (
                  <ContentDiv>
                    <CellHeaderDiv>{t('diskExplorer.mftId')}</CellHeaderDiv>
                    <CellBodyDiv>{mftNumber(source.entry)}</CellBodyDiv>
                  </ContentDiv>
                )}
              </>
            )}
            {evidence.map(({ key, value }) => (
              <ContentDiv key={key}>
                <CellHeaderDiv>{t(`diskExplorer.${key}`)}</CellHeaderDiv>
                <CellBodyDiv>
                  {typeof value === 'number'
                    ? entryDate(value, config.ui)
                    : value}
                </CellBodyDiv>
              </ContentDiv>
            ))}
            {explorerImage?.info?.format === 'ewf' && !source && (
              <EwfVerify imageKey={explorerImage.key} />
            )}
          </>
        ) : (
          <NoDataMessage>{t('common.noData')}</NoDataMessage>
        )
      }
      open
    />
  );
};

export default React.memo(FileInfoCollapse);
