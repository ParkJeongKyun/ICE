import styled from 'styled-components';

export {
  ContentDiv,
  CellHeaderDiv,
  CellBodyDiv,
} from '@/components/InfoCollapse/InfoCollapse.styles';

// 카카오 맵
export const IceMapContainer = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 0px;
`;

export const IceMap = styled.div`
  user-select: none;
  width: 100%;
  height: 150px;
`;

export const DisabledMapPlaceholder = styled.div`
  width: 100%;
  min-height: 150px;
  background-color: var(--main-hover-color);

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  color: var(--ice-main-color-warning);
  opacity: 0.7;
  text-align: center;

  svg {
    opacity: 0.5;
  }

  span {
    font-size: 0.75rem;
    line-height: 1.4;
  }
`;

/** 지도를 불러오기 전 안내와 '지도 보기' 단추 */
export const MapRequest = styled(DisabledMapPlaceholder)`
  color: var(--main-color);
  opacity: 1;
  padding: 10px;
  box-sizing: border-box;
`;

export const AddressInfo = styled.div`
  padding: 5px 10px;
`;
