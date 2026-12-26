import React from 'react';
import { useTranslations } from 'next-intl';
import { Note } from '@/components/DiskSearch/DiskSearch.styles';
import { HintBtn } from '@/components/DiskTree/DiskTree.styles';
import { useDisk } from '@/contexts/DiskContext/DiskContext';
import { lostKey } from '@/hooks/useDiskLost';
import { ORPHANS_PATH } from '@/utils/diskImage';

interface Props {
  imageKey: string;
  partition: number;
  session: number;
}

const useLost = ({ imageKey, partition, session }: Props) => {
  const { losts, findLost } = useDisk();
  const saved = losts[lostKey(imageKey, partition)];
  return {
    // 이미지를 다시 열었으면 찾은 것도 사라졌으므로 다시 찾게
    lost:
      saved && (saved.status === 'running' || saved.session === session)
        ? saved
        : undefined,
    find: () => findLost(imageKey, partition),
  };
};

/** 경로 줄의 단추: 어느 폴더에서 눌러도 파티션 전체에서 찾음 (진행·결과 줄이 있으면 그 줄의 단추로) */
export const LostButton: React.FC<Props> = (props) => {
  const t = useTranslations('diskExplorer');
  const { lost, find } = useLost(props);
  if (lost && !lost.seen) return null;
  return (
    <HintBtn type="button" title={t('lostHint')} onClick={find}>
      {t('lostStart')}
    </HintBtn>
  );
};

/** 포맷했거나 지운 FAT·exFAT 디스크의 빈 자리에서 옛 폴더 찾기: 진행과 결과 (어느 폴더를 보고 있든) */
const LostFolders: React.FC<
  Props & {
    /** 보고 있는 폴더 */
    path: string;
    /** 찾은 폴더로 */
    open: (path: string) => void;
  }
> = ({ path, open, ...props }) => {
  const t = useTranslations('diskExplorer');
  const { cancelLost, hideLost } = useDisk();
  const { lost, find } = useLost(props);
  const { imageKey, partition } = props;
  if (!lost) return null;

  const again = (
    <HintBtn type="button" onClick={find}>
      {t('lostAgain')}
    </HintBtn>
  );
  const inside = path === ORPHANS_PATH || path.startsWith(`${ORPHANS_PATH}/`);
  // 빠진 것이 있다는 것은 결과 줄을 닫았어도 찾은 폴더를 볼 때는 알림
  const partial = lost.status === 'done' && lost.partial && (
    <Note $bad>{t('lostPartial')}</Note>
  );
  if (lost.seen) return inside ? partial : null;

  const hide = (
    <HintBtn type="button" onClick={() => hideLost(imageKey, partition)}>
      {t('lostHide')}
    </HintBtn>
  );
  if (lost.status === 'running')
    return (
      <Note role="status">
        {t('lostRunning', {
          percent: lost.total
            ? Math.min(99, Math.floor((lost.read / lost.total) * 100))
            : 0,
        })}{' '}
        <HintBtn type="button" onClick={() => cancelLost(imageKey, partition)}>
          {t('scanCancel')}
        </HintBtn>
      </Note>
    );
  if (lost.status !== 'done')
    return (
      <Note $bad>
        {t(lost.status === 'failed' ? 'lostFailed' : 'lostCancelled')} {again}{' '}
        {hide}
      </Note>
    );
  const found = lost.folders + lost.files > 0;
  return (
    <>
      <Note role="status">
        {found
          ? t('lostFound', { folders: lost.folders, files: lost.files })
          : t('lostNone')}{' '}
        {found && !inside && (
          <HintBtn type="button" onClick={() => open(ORPHANS_PATH)}>
            {t('lostOpen')}
          </HintBtn>
        )}{' '}
        {again} {hide}
      </Note>
      {partial}
    </>
  );
};

export default LostFolders;
