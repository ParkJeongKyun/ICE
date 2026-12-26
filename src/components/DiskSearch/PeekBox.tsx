import React, { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import { useDisk } from '@/contexts/DiskContext/DiskContext';
import { formatOffset } from '@/utils/formatters';
import { hexDump } from '@/utils/webMcp';
import { Peek } from './DiskSearch.styles';

/** 보여 주는 크기와, 고른 자리 앞에 보이는 크기 (한 줄 16바이트에 맞춤) */
const PEEK_BYTES = 256;
const BEFORE = 64;

/** 디스크의 한 자리 주변을 헥스로 (어느 파일에도 들지 않은 자리도 볼 수 있게) */
const PeekBox: React.FC<{ imageKey: string; name: string; offset: number }> = ({
  imageKey,
  name,
  offset,
}) => {
  const t = useTranslations('diskExplorer');
  const { peek } = useDisk();
  const { config } = useConfig();
  const [seen, setSeen] = useState<Awaited<ReturnType<typeof peek>>>();
  const from = Math.max(0, offset - (offset % 16) - BEFORE);
  useEffect(() => {
    let current = true;
    setSeen(undefined);
    void peek(imageKey, from, PEEK_BYTES).then((found) => {
      if (current) setSeen(found);
    });
    return () => {
      current = false;
    };
  }, [peek, imageKey, from]);
  return (
    <Peek
      aria-label={t('peekTitle', {
        name,
        offset: formatOffset(offset, config.ui.numberBase),
      })}
      tabIndex={0}
    >
      {seen?.damaged && <strong>{t('peekDamaged')}</strong>}
      {seen === null ? t('peekFailed') : seen && hexDump(seen.bytes, from)}
    </Peek>
  );
};

export default PeekBox;
