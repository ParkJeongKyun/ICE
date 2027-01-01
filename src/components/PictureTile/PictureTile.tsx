import React, { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { FileIcon, fileKind } from '@/components/DiskIcons/DiskIcons';
import type { DiskQueryRow } from '@/types/worker/analysis.worker.types';
import { entryState } from '@/utils/diskImage';
import { shownName } from '@/utils/shownName';
import type { Thumbnail, ThumbnailLoader } from '@/utils/thumbnails';
import { Caption, Picture, Tile } from './PictureTile.styles';

/** 갤러리의 한 칸: 썸네일, 이름, 상태 (삭제됨, 덮어쓰기됨 등) */
const PictureTile: React.FC<
  {
    row: DiskQueryRow;
    loader: ThumbnailLoader | null;
    /** 이 파일을 읽음 */
    read: (row: DiskQueryRow) => Promise<File>;
    /** 오른쪽 위의 단추 */
    children?: React.ReactNode;
  } & React.ComponentProps<typeof Tile>
> = ({ row, loader, read, children, ...rest }) => {
  const t = useTranslations('diskExplorer');
  const { entry, partition } = row;
  const [thumbnail, setThumbnail] = useState<Thumbnail | null>(null);
  const empty = !!entry.elsewhere || !!entry.closed || !entry.size;
  useEffect(() => {
    setThumbnail(null);
    if (!loader || empty) return;
    let shown = true;
    const { done, hide } = loader.show(
      `${partition}|${entry.path}`,
      entry.size,
      () => read(row)
    );
    void done.then((made) => shown && setThumbnail(made));
    return () => {
      shown = false;
      hide();
    };
    // 같은 파일이면 줄이 새로 와도 다시 읽지 않음
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loader, partition, entry.path, empty]);

  const state = [
    entryState(entry, t),
    thumbnail?.fault && t(`pictureFault.${thumbnail.fault}`),
  ]
    .filter(Boolean)
    .join(', ');
  const problem = empty || thumbnail?.problem;
  return (
    <Tile role="gridcell" {...rest}>
      <Picture>
        {thumbnail?.url ? (
          // 이름은 아래에 있으므로 그림은 읽어 주지 않음
          <img src={thumbnail.url} alt="" draggable={false} />
        ) : problem ? (
          t(thumbnail?.problem === 'large' ? 'largePicture' : 'noPreview')
        ) : (
          <FileIcon kind={fileKind(entry.name)} size={22} />
        )}
      </Picture>
      <Caption $deleted={entry.deleted}>{shownName(entry.name)}</Caption>
      {state && <Caption $bad>{state}</Caption>}
      {children}
    </Tile>
  );
};

export default PictureTile;
