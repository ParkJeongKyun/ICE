'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import { useJumpToOffset } from '@/hooks/useJumpToOffset';
import Collapse from '@/components/common/Collapse/Collapse';
import {
  AnomalyItem,
  CellBodyDiv,
  CellHeaderDiv,
  ContentDiv,
  SubHeader,
  ToneText,
} from '../../InfoCollapse.styles';
import PeInfoRow, { HIGH_ENTROPY_THRESHOLD } from '../PeInfoRow';
import { isInFile } from '../OffsetJump';
import type { PeSection } from '@/types';
import { formatOffset, getZonedDate } from '@/utils/formatters';
import { shownName, shownText } from '@/utils/shownName';

const PeBasicCollapse: React.FC = () => {
  const t = useTranslations('peInfo');
  const { config } = useConfig();
  const { activeData } = useTab();
  const onJumpToOffset = useJumpToOffset();
  const peData = activeData?.peData;

  if (!peData) return null;

  const { basic, hashes, versionInfo, anomalies } = peData;
  // 섹션마다 따로 보아야 패킹이 드러남 (평균은 빈 섹션 때문에 낮아짐)
  const top = (peData.sections ?? []).reduce<PeSection | undefined>(
    (best, s) => (!best || s.entropy > best.entropy ? s : best),
    undefined
  );
  const entropy = top && `${top.entropy.toFixed(4)} (${shownName(top.name)})`;

  return (
    <Collapse id="pe-basic" title={t('groups.basic')} open>
      <PeInfoRow field="magic">{basic.magic}</PeInfoRow>
      <PeInfoRow field="machine">{basic.machine}</PeInfoRow>
      {basic.language && (
        <PeInfoRow field="language">{basic.language}</PeInfoRow>
      )}
      {basic.compiler && (
        <PeInfoRow field="compiler">{basic.compiler}</PeInfoRow>
      )}
      <PeInfoRow field="entropy">
        {top && top.entropy > HIGH_ENTROPY_THRESHOLD ? (
          <ToneText $tone="danger">{entropy}</ToneText>
        ) : (
          (entropy ?? '-')
        )}
      </PeInfoRow>
      <PeInfoRow field="timeDateStamp">
        {getZonedDate(
          basic.timeDateStamp,
          config.ui.dateFormat,
          config.ui.timeZone
        ) || basic.timeDateStamp}
      </PeInfoRow>
      <PeInfoRow field="imageBase">{basic.imageBase}</PeInfoRow>
      <PeInfoRow
        field="entryPoint"
        onJump={
          isInFile(basic.entryPointOffset)
            ? () => onJumpToOffset(basic.entryPointOffset)
            : undefined
        }
      >
        {basic.entryPoint} (
        {isInFile(basic.entryPointOffset)
          ? formatOffset(basic.entryPointOffset, config.ui.numberBase)
          : '-'}
        )
      </PeInfoRow>

      {hashes && (
        <>
          <SubHeader>{t('hashes.name')}</SubHeader>
          <PeInfoRow field="impHash" mono>
            {hashes.impHash || '-'}
          </PeInfoRow>
          <PeInfoRow field="authentihash" mono>
            {hashes.authentihash}
          </PeInfoRow>
        </>
      )}

      {versionInfo && Object.keys(versionInfo).length > 0 && (
        <>
          <SubHeader>{t('versionInfo.name')}</SubHeader>
          {Object.entries(versionInfo).map(([key, value]) => (
            <ContentDiv key={key}>
              <CellHeaderDiv>{shownName(key)}</CellHeaderDiv>
              <CellBodyDiv>{shownText(value)}</CellBodyDiv>
            </ContentDiv>
          ))}
        </>
      )}

      {anomalies && anomalies.length > 0 && (
        <>
          <SubHeader>{t('anomalies.name')}</SubHeader>
          {anomalies.map((anomaly, i) => (
            <AnomalyItem key={i}>{anomaly}</AnomalyItem>
          ))}
        </>
      )}
    </Collapse>
  );
};

export default React.memo(PeBasicCollapse);
