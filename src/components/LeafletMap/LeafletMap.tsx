'use client';
import { useLayoutEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  IceMap,
  IceMapContainer,
  AddressInfo,
  ContentDiv,
  CellHeaderDiv,
  CellBodyDiv,
  DisabledMapPlaceholder,
  MapRequest,
} from './LeafletMap.styles';
import {
  isValidLocation,
  getAddress,
  isZeroLocation,
} from '@/utils/getAddress';
import { InlineButton } from '@/components/InfoCollapse/InfoCollapse.styles';
import eventBus from '@/types/eventBus';
// Ignore missing type declarations for CSS side-effect import
// @ts-ignore
import 'leaflet/dist/leaflet.css';

import { useTranslations, useLocale } from 'next-intl';
import { useAddressCache } from '@/contexts/TabDataContext/TabDataContext';
import Tooltip from '@/components/common/Tooltip/Tooltip';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import SignalIcon from '@/components/common/Icons/SignalIcon';
import MapPinOffIcon from '@/components/common/Icons/MapPinOffIcon';

interface Props {
  latitude: string;
  longitude: string;
}

const LeafletMap: React.FC<Props> = ({ latitude, longitude }) => {
  const t = useTranslations();
  const locale = useLocale();
  const { config } = useConfig();
  const { updateAddressCache, addressCache } = useAddressCache();
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  // '지도 보기'를 누른 좌표 (누른 사진의 좌표만 외부로 보냄)
  const [requested, setRequested] = useState<ReadonlySet<string>>(new Set());

  const coords = `${latitude},${longitude}`;
  // 이 좌표의 주소 (다른 사진의 주소나 늦게 온 응답이 섞이지 않게 좌표별 캐시에서 바로 읽음)
  const address =
    addressCache[locale]?.[`${parseFloat(latitude)},${parseFloat(longitude)}`]
      ?.address;
  const allowed = config.analysis.mapAutoLoad || requested.has(coords);

  useLayoutEffect(() => {
    if (
      !isValidLocation(latitude, longitude) ||
      !allowed ||
      isZeroLocation(latitude, longitude)
    ) {
      return;
    }

    if (address) return;

    (async () => {
      try {
        const resolvedAddress = await getAddress(latitude, longitude, locale);
        updateAddressCache(locale, latitude, longitude, {
          address: resolvedAddress,
          latitude,
          longitude,
        });
      } catch (error) {
        console.error('[LeafletMap] 주소 조회 실패:', error);
        eventBus.emit('toast', { code: 'ADDRESS_FETCH_ERROR' });
      }
    })();
    // 지도 보기를 허용하면 주소도 불러옴 (빠져 있으면 지도만 나오고 주소는 빈 채로 남음)
    // 주소 캐시는 일부러 뺌: 캐시가 바뀔 때마다 다시 돌 필요는 없고, 그때의 캐시를 보면 됨
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [latitude, longitude, locale, allowed]);

  // 지도 초기화 및 렌더링
  useLayoutEffect(() => {
    const markerIcon = '/marker/marker-camera.svg';
    const shadowIcon = '/marker/marker-shadow.svg';

    const MarkerIcon = L.icon({
      iconUrl: markerIcon,
      shadowUrl: shadowIcon,
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41],
    });

    L.Marker.prototype.options.icon = MarkerIcon;
    if (!isValidLocation(latitude, longitude)) {
      eventBus.emit('toast', { code: 'LEAFLET_MAP_INVALID_LOCATION' });
      return;
    }

    if (!allowed || isZeroLocation(latitude, longitude)) {
      return;
    }

    try {
      const lat = parseFloat(latitude);
      const lng = parseFloat(longitude);

      const container = document.getElementById('IceLocaionMap');
      if (!container) {
        throw new Error('Map container not found');
      }

      // 기존 맵이 있으면 제거
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }

      const map = L.map('IceLocaionMap').setView([lat, lng], 16);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      const marker = L.marker([lat, lng], { icon: MarkerIcon }).addTo(map);
      markerRef.current = marker;
      mapRef.current = map;

      // 컴포넌트 언마운트 시 맵 정리
      return () => {
        if (mapRef.current) {
          mapRef.current.remove();
          mapRef.current = null;
        }
      };
    } catch (error) {
      eventBus.emit('toast', { code: 'LEAFLET_MAP_LOAD_ERROR' });
    }
  }, [latitude, longitude, allowed]);

  const isZero = isZeroLocation(latitude, longitude);

  return (
    <IceMapContainer>
      {isZero ? (
        <DisabledMapPlaceholder>
          <MapPinOffIcon width={24} height={24} />
          <div style={{ fontWeight: 600, fontSize: '0.8rem' }}>
            {t('map.zeroLocation')}
          </div>
          <span>{t('map.zeroLocationMessage')}</span>
        </DisabledMapPlaceholder>
      ) : !allowed ? (
        <MapRequest>
          <SignalIcon width={24} height={24} />
          <span>{t('map.sendNotice')}</span>
          <InlineButton
            onClick={() => setRequested((prev) => new Set(prev).add(coords))}
          >
            {t('map.show')}
          </InlineButton>
        </MapRequest>
      ) : (
        <IceMap id="IceLocaionMap" />
      )}
      <AddressInfo>
        <ContentDiv>
          <CellHeaderDiv>{t('map.address')}</CellHeaderDiv>
          <CellBodyDiv>
            {address ? (
              <Tooltip text={`${latitude}, ${longitude}`}>{address}</Tooltip>
            ) : (
              `${latitude}, ${longitude}`
            )}
          </CellBodyDiv>
        </ContentDiv>
      </AddressInfo>
    </IceMapContainer>
  );
};

export default LeafletMap;
