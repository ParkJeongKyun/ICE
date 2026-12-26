'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import Collapse from '@/components/common/Collapse/Collapse';
import { isValidLocation } from '@/utils/getAddress';
import Spinner from '@/components/common/Spinner/Spinner';
import { NoDataMessage } from '../../InfoCollapse.styles';

import dynamic from 'next/dynamic';

const LeafletMap = dynamic(() => import('@/components/LeafletMap/LeafletMap'), {
  ssr: false,
  loading: () => (
    <div style={{ height: 300, display: 'grid', placeItems: 'center' }}>
      <Spinner />
    </div>
  ),
});

const MapCollapse: React.FC = () => {
  const t = useTranslations();
  const { activeData } = useTab();
  const lat = activeData?.exifInfo?.location?.lat;
  const lng = activeData?.exifInfo?.location?.lng;
  const problem = activeData?.exifInfo?.location?.problem;
  const isValid = isValidLocation(lat, lng);

  return (
    <Collapse
      id="img-map"
      title={t('map.title')}
      children={
        isValid ? (
          <>
            {problem && (
              <NoDataMessage style={{ padding: 8 }}>
                {t(`map.${problem}`)}
              </NoDataMessage>
            )}
            <LeafletMap latitude={lat || ''} longitude={lng || ''} />
          </>
        ) : (
          <NoDataMessage>
            {t(problem ? `map.${problem}` : 'common.noData')}
          </NoDataMessage>
        )
      }
      removePadding={isValid}
      open
    />
  );
};

export default React.memo(MapCollapse);
