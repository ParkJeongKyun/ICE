import React from 'react';
import { useTranslations } from 'next-intl';
import { DownloadIcon, FolderIcon } from '@/components/DiskIcons/DiskIcons';
import {
  Empty,
  Grid,
  HeadCell,
  HeadRow,
  HEAD_HEIGHT,
  HeaderBtn,
  RowBtn,
  ROW_HEIGHT,
  TileRow,
} from '@/components/DiskFileList/DiskFileList.styles';
import { TOUCH_BAR, TOUCH_ROW } from '@/constants/touch';
import { useCoarse } from '@/hooks/useCoarse';
import { useVirtualRows } from '@/hooks/useVirtualRows';

export interface GridColumn {
  label: string;
  right?: boolean;
  /** 넓을 때만 보이는 열 */
  wide?: boolean;
  /** 아주 좁으면 숨기는 열 */
  mid?: boolean;
  title?: string;
  /** 지금 이 열로 정렬함 (desc: 내림차순) */
  sorted?: boolean;
  desc?: boolean;
  /** 누르면 정렬 (없으면 누를 수 없는 열) */
  onSort?: () => void;
}

/** 표의 줄 상태: 보이는 줄, 고른 줄 (resetKey가 바뀌면 맨 위로) */
export const useGridRows = (
  count: number,
  resetKey: string,
  visible = true,
  tile?: { width: number; height: number }
) => {
  const coarse = useCoarse();
  const rowHeight = tile?.height ?? ROW_HEIGHT + (coarse ? TOUCH_ROW : 0);
  const rows = useVirtualRows({
    count,
    rowHeight,
    headHeight: HEAD_HEIGHT + (coarse ? TOUCH_BAR : 0),
    resetKey,
    visible,
    tileWidth: tile?.width,
  });
  return { ...rows, rowHeight, tiled: !!tile };
};

/** 파일 목록과 찾기 창들의 표: 보이는 줄만 그리고, 키보드로 옮겨 다님 (높이는 담은 칸의 남는 자리) */
const ResultGrid: React.FC<{
  /** 줄 id의 앞부분 (고른 줄을 화면 읽기 프로그램에 알림) */
  id: string;
  label: string;
  rows: ReturnType<typeof useGridRows>;
  count: number;
  columns: GridColumn[];
  /** 열의 폭 (CSS grid-template-columns, 없으면 파일 목록의 것) */
  layout?: React.ComponentProps<typeof HeadRow>['$columns'];
  /** 줄 대신 보일 글 (줄이 있으면 없음) */
  empty?: React.ReactNode;
  multiselectable?: boolean;
  renderRow: (index: number) => React.ReactNode;
  /** Enter, Backspace */
  onOpen: () => void;
  onBack: () => void;
  /** 그 밖의 키: 처리했으면 참 */
  onKey?: (e: React.KeyboardEvent) => boolean;
  /** 표 아래 (고른 줄의 자세한 내용) */
  children?: React.ReactNode;
}> = ({
  id,
  label,
  rows: {
    gridRef,
    cursor,
    first,
    last,
    rowHeight,
    perRow,
    tiled,
    moveByKey,
    onScroll,
  },
  count,
  columns,
  layout,
  empty,
  multiselectable,
  renderRow,
  onOpen,
  onBack,
  onKey,
  children,
}) => {
  const onKeyDown = (e: React.KeyboardEvent) => {
    // 줄 안의 단추에서 누른 키는 단추가 처리
    if (e.target !== gridRef.current) return;
    if (e.key === 'Enter') onOpen();
    else if (e.key === 'Backspace') onBack();
    else if (!onKey?.(e) && !moveByKey(e)) return;
    e.preventDefault();
  };
  return (
    <>
      <Grid
        ref={gridRef}
        role="grid"
        aria-label={label}
        aria-rowcount={Math.ceil(count / perRow) + 1}
        aria-multiselectable={multiselectable}
        data-detail={React.Children.toArray(children).length ? '' : undefined}
        // 고른 줄이 그려져 있을 때만 (보이는 줄만 그리므로 스크롤로 빠졌을 수 있음)
        aria-activedescendant={
          cursor >= first && cursor < last ? `${id}-${cursor}` : undefined
        }
        tabIndex={0}
        onScroll={onScroll}
        onKeyDown={onKeyDown}
      >
        <HeadRow role="row" aria-rowindex={1} $columns={layout}>
          {columns.map((c, i) => (
            <HeadCell
              key={i}
              type="button"
              role="columnheader"
              $right={c.right}
              data-wide={c.wide || undefined}
              data-mid={c.mid || undefined}
              disabled={!c.onSort}
              title={c.title}
              aria-sort={
                c.sorted ? (c.desc ? 'descending' : 'ascending') : undefined
              }
              onClick={c.onSort}
            >
              {c.label}
              {c.sorted && (c.desc ? ' ▾' : ' ▴')}
            </HeadCell>
          ))}
          <span />
        </HeadRow>
        {empty !== undefined ? (
          empty && <Empty>{empty}</Empty>
        ) : (
          <div
            role="presentation"
            style={{
              height: Math.ceil(count / perRow) * rowHeight,
              position: 'relative',
            }}
          >
            <div
              role="rowgroup"
              style={{
                transform: `translateY(${(first / perRow) * rowHeight}px)`,
              }}
            >
              {tiled
                ? Array.from(
                    { length: Math.ceil((last - first) / perRow) },
                    (_, line) => {
                      const from = first + line * perRow;
                      const length = Math.min(perRow, last - from);
                      return (
                        <TileRow
                          key={from}
                          role="row"
                          aria-rowindex={from / perRow + 2}
                          style={{
                            height: rowHeight,
                            gridTemplateColumns: `repeat(${perRow}, 1fr)`,
                          }}
                        >
                          {Array.from({ length }, (_, n) =>
                            renderRow(from + n)
                          )}
                        </TileRow>
                      );
                    }
                  )
                : Array.from({ length: last - first }, (_, n) =>
                    renderRow(first + n)
                  )}
            </div>
          </div>
        )}
      </Grid>
      {children}
    </>
  );
};

/** 줄 끝의 단추 (누르면 줄은 고르지 않음) */
export const RowButton: React.FC<{
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}> = ({ label, onClick, children }) => (
  <RowBtn
    type="button"
    tabIndex={-1}
    aria-label={label}
    title={label}
    onClick={(e) => {
      e.stopPropagation();
      onClick();
    }}
  >
    {children}
  </RowBtn>
);

/** 그 파일이 든 폴더에서 보기 */
export const FolderButton: React.FC<{ onClick: () => void }> = ({
  onClick,
}) => {
  const t = useTranslations('diskExplorer');
  return (
    <RowButton label={t('showInFolder')} onClick={onClick}>
      <FolderIcon open />
    </RowButton>
  );
};

/** 창 머리의 CSV 저장 */
export const CsvButton: React.FC<{
  disabled: boolean;
  onClick: () => void;
}> = ({ disabled, onClick }) => {
  const t = useTranslations('diskExplorer');
  return (
    <HeaderBtn
      type="button"
      title={t('exportCsv')}
      aria-label={t('exportCsv')}
      disabled={disabled}
      onClick={onClick}
    >
      <DownloadIcon />
    </HeaderBtn>
  );
};

export default ResultGrid;
