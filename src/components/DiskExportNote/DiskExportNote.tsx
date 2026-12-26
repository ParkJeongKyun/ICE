import React from 'react';
import { useTranslations } from 'next-intl';
import { useDisk } from '@/contexts/DiskContext/DiskContext';
import { isExporting } from '@/hooks/useDiskExport';
import { formatBytes } from '@/utils/formatters';
import { HintBtn } from '@/components/DiskTree/DiskTree.styles';
import { Note } from '@/components/DiskSearch/DiskSearch.styles';

/** 여러 파일 내보내기의 진행과 결과 (탭을 바꿔도 보이게 탐색기 아래에) */
const DiskExportNote: React.FC = () => {
  const t = useTranslations('diskExplorer');
  const { exporting, cancelExport, dismissExport } = useDisk();
  if (!exporting) return null;
  const { status, saved, failed, bytes, total, totalBytes, incomplete } =
    exporting;
  const number = (n: number) => n.toLocaleString();
  const text = {
    preparing: () => t('exportPreparing'),
    running: () =>
      t('exportRunning', {
        done: number(saved + failed),
        total: number(total),
        bytes: `${formatBytes(bytes)} / ${formatBytes(totalBytes)}`,
      }),
    done: () =>
      t('exportDone', { count: number(saved), bytes: formatBytes(bytes) }) +
      (failed ? ` ${t('exportSkipped', { count: number(failed) })}` : '') +
      (incomplete ? ` ${t('exportIncomplete')}` : ''),
    saving: () => t('exportSaving'),
    uncollected: () => t('exportUncollected'),
    cancelled: () => t('exportCancelled'),
    failed: () => t('exportBroken'),
    tooLarge: () => t('exportNoMemory'),
  }[status]();
  return (
    <Note
      role="status"
      $bad={
        failed > 0 ||
        incomplete ||
        ['failed', 'tooLarge', 'uncollected'].includes(status)
      }
    >
      {text}
      {status !== 'saving' && (
        <HintBtn
          type="button"
          onClick={isExporting(exporting) ? cancelExport : dismissExport}
        >
          {t(isExporting(exporting) ? 'scanCancel' : 'exportDismiss')}
        </HintBtn>
      )}
    </Note>
  );
};

export default DiskExportNote;
