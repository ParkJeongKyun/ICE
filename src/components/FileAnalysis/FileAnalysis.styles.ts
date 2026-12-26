import styled from 'styled-components';
import {
  CellHeaderDiv,
  ImportList,
  SectionTable,
} from '@/components/InfoCollapse/InfoCollapse.styles';

import { IceMap, MapRequest } from '@/components/LeafletMap/LeafletMap.styles';

/** 분석 내용 (넓은 자리에 맞게: 이름 칸은 좁게, 긴 목록은 안에서 또 스크롤하지 않게) */
export const Body = styled.div`
  /* 안의 트리가 이 칸의 높이에 맞추게 (cqh) */
  container-type: size;
  flex: 0 1 auto;
  min-height: 0;
  overflow: auto;

  /* 지도는 주소 한 줄을 빼고 칸을 가득 */
  ${IceMap}, ${MapRequest} {
    height: max(150px, 100cqh - 44px);
  }
  ${CellHeaderDiv} {
    flex-basis: min(35%, 190px);
  }
  ${ImportList} {
    max-height: none;
  }
  ${SectionTable} {
    font-size: 0.72rem;
    margin-top: 0;
  }
`;
