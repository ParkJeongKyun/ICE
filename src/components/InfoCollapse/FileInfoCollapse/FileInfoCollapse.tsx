'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import Collapse from '@/components/common/Collapse/Collapse';
import Tooltip from '@/components/common/Tooltip/Tooltip';
import {
  CellBodyDiv,
  CellHeaderDiv,
  ContentDiv,
  NameTimes,
  NoDataMessage,
  Reasons,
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
import { shownName, shownText } from '@/utils/shownName';

const FileInfoCollapse: React.FC = () => {
  const t = useTranslations();
  const { config } = useConfig();
  const { activeData } = useTab();
  const fileInfo = activeData?.fileInfo;
  const source = activeData?.diskSource;
  const recovery = source
    ? contentHints(source.entry, (key) => t(`diskExplorer.${key}`))
    : [];
  const { imageFor, insideOf } = useDisk();
  const file = activeData?.file;

  // 이 탭이 탐색기에 추가한 이미지 파일 자체인지 (안에서 연 파일은 diskSource로 따로 보임)
  // (안에서 펼친 것은 탭의 것과 File이 다르므로 자리로)
  const explorerImage =
    imageFor({ file }) ??
    (source && insideOf({ ...source, path: source.entry.path }));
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
    unsupported: activeData?.textEncoding
      ? 'analysisText'
      : 'analysisUnsupported',
    tooLarge: 'analysisTooLarge',
    loading: 'analysisLoading',
  }[activeData?.analysis ?? 'done'];

  // $FILE_NAME의 시각 4개는 자주 보지 않으므로 접어 둠
  const times = source
    ? entryTimes(source.entry).filter(({ key }) => key !== 'modified') // 위에 이미 있음
    : [];
  const nameTimes = times.filter(({ key }) => key.startsWith('name'));
  const timeRow = ({ key, ms }: (typeof times)[number]) => (
    <ContentDiv key={key}>
      <CellHeaderDiv>{t(`diskExplorer.${key}`)}</CellHeaderDiv>
      <CellBodyDiv>
        {date(ms, key === 'accessed' ? accessedDate : entryDate)}
      </CellBodyDiv>
    </ContentDiv>
  );

  return (
    <Collapse
      id="file-info"
      title={t('fileInfo.title')}
      children={
        fileInfo ? (
          <>
            <ContentDiv>
              <CellHeaderDiv>{t('fileInfo.fileName')}</CellHeaderDiv>
              <CellBodyDiv style={{ whiteSpace: 'pre-wrap' }}>
                {shownName(fileInfo.name)}
              </CellBodyDiv>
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
            {/* 탐색기에 연 디스크 이미지는 안을 보여 주므로 '분석하지 않음'이 맞지 않음 */}
            {activeData?.analysis &&
              !(explorerImage && activeData.analysis === 'unsupported') && (
                <ContentDiv>
                  <CellHeaderDiv>
                    <Tooltip text={t('fileInfo.analysisMessage')}>
                      {t('fileInfo.analysis')}
                    </Tooltip>
                  </CellHeaderDiv>
                  <CellBodyDiv>{t(`fileInfo.${analysisKey}`)}</CellBodyDiv>
                </ContentDiv>
              )}
            {source && (
              <>
                <ContentDiv>
                  <CellHeaderDiv>
                    {t(
                      source.partitionInfo.fs === 'zip'
                        ? 'diskExplorer.pathInZip'
                        : 'diskExplorer.pathInImage'
                    )}
                  </CellHeaderDiv>
                  <CellBodyDiv style={{ whiteSpace: 'pre-wrap' }}>
                    {shownName(source.entry.path)}
                    {source.entry.deleted && ` (${t('diskExplorer.deleted')})`}
                  </CellBodyDiv>
                </ContentDiv>
                {recovery.length > 0 && (
                  <ContentDiv>
                    <CellHeaderDiv>{t('diskExplorer.recovery')}</CellHeaderDiv>
                    <CellBodyDiv>
                      <Reasons>
                        {recovery.map((text) => {
                          // "덮어써짐: 설명" (이름이 없는 것은 설명만)
                          const [name, about] = text.split(/: (.*)/s);
                          return (
                            <div key={text}>
                              {about && (
                                <VerifyResult $bad>{name}: </VerifyResult>
                              )}
                              {about || name}
                            </div>
                          );
                        })}
                      </Reasons>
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
                {times.filter((x) => !nameTimes.includes(x)).map(timeRow)}
                {nameTimes.length > 0 && (
                  <NameTimes>
                    <summary>{t('fileInfo.nameTimes')}</summary>
                    {nameTimes.map(timeRow)}
                  </NameTimes>
                )}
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
                        <CellBodyDiv>
                          {shownName(source.entry[key])}
                        </CellBodyDiv>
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
                    : shownText(value)}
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
