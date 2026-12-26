import React from 'react';
import { useTranslations } from 'next-intl';
import { Note } from '@/components/DiskSearch/DiskSearch.styles';
import { HintBtn } from '@/components/DiskTree/DiskTree.styles';
import { useDisk } from '@/contexts/DiskContext/DiskContext';
import { lostKey } from '@/hooks/useDiskLost';

/** 포맷했거나 지운 FAT·exFAT 디스크의 빈 자리에서 옛 폴더 찾기 (맨 위 폴더의 목록 위에) */
const LostFolders: React.FC<{
  imageKey: string;
  partition: number;
  session: number;
}> = ({ imageKey, partition, session }) => {
  const t = useTranslations('diskExplorer');
  const { losts, findLost, cancelLost } = useDisk();
  const saved = losts[lostKey(imageKey, partition)];
  // 이미지를 다시 열었으면 찾은 것도 사라졌으므로 다시 찾게
  const lost =
    saved && (saved.status === 'running' || saved.session === session)
      ? saved
      : undefined;
  const start = (
    <HintBtn type="button" onClick={() => findLost(imageKey, partition)}>
      {t(lost ? 'lostAgain' : 'lostStart')}
    </HintBtn>
  );

  if (!lost)
    return (
      <Note>
        {t('lostAbout')} {start}
      </Note>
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
        {t(lost.status === 'failed' ? 'lostFailed' : 'lostCancelled')} {start}
      </Note>
    );
  return (
    <>
      <Note role="status">
        {lost.folders + lost.files > 0
          ? t('lostFound', { folders: lost.folders, files: lost.files })
          : t('lostNone')}{' '}
        {start}
      </Note>
      {lost.partial && <Note $bad>{t('lostPartial')}</Note>}
    </>
  );
};

export default LostFolders;
