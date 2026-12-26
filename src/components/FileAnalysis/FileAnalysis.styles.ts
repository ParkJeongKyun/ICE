import styled from 'styled-components';
import { CellHeaderDiv } from '@/components/InfoCollapse/InfoCollapse.styles';
import { IceMap, MapRequest } from '@/components/LeafletMap/LeafletMap.styles';

/** 분석 내용 (넓은 자리에 맞게 이름 칸은 좁게) */
export const Body = styled.div<{ $fill: boolean; $text: boolean }>`
  flex: 0 1 auto;
  min-height: 0;
  overflow: auto;

  /* 글: 스스로 스크롤함 */
  ${({ $text }) =>
    $text && 'display: flex; flex-direction: column; overflow: hidden;'}

  /* 지도: 주소 한 줄을 빼고 칸을 가득 (칸의 높이를 기준으로: cqh) */
  ${({ $fill }) => $fill && 'container-type: size;'}
  ${IceMap}, ${MapRequest} {
    height: max(150px, 100cqh - 44px);
  }
  ${CellHeaderDiv} {
    flex-basis: min(35%, 190px);
  }
`;
