import React, { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import styled from 'styled-components';
import DialogBox, {
  ActionBtn,
  Actions,
  Text,
} from '@/components/common/ConfirmDialog/DialogBox';
import { Field } from '@/components/DiskSearch/DiskSearch.styles';
import { useDisk, type DiskPlace } from '@/contexts/DiskContext/DiskContext';
import type { DiskUnlockResult } from '@/types/worker/analysis.worker.types';

const KeyField = styled(Field)`
  width: 100%;
  height: calc(26px + var(--touch-row));
  margin-top: 8px;
`;

const KeyId = styled.span`
  display: block;
  font-family: monospace;
  overflow-wrap: anywhere;
  user-select: all;
`;

const Problem = styled(Text)`
  color: var(--ice-main-color-warning);
`;

/**
 * BitLocker 볼륨의 잠금을 푸는 창
 * 열자마자 키 없이 한 번 해 보아, 키가 이미지 안에 있으면(보호 일시 중지) 바로 풀고 풀 수 없는 볼륨이면 이유를 보임
 */
const UnlockDialog: React.FC<{
  name: string;
  place: DiskPlace;
  onClose: () => void;
}> = ({ name, place, onClose }) => {
  const t = useTranslations('diskExplorer');
  const tCommon = useTranslations('common');
  const { unlock } = useDisk();
  const { imageKey, partition } = place;
  const [secret, setSecret] = useState('');
  const [result, setResult] = useState<DiskUnlockResult>();
  const [busy, setBusy] = useState(true);
  const field = useRef<HTMLInputElement>(null);
  // 창을 닫은 뒤에 끝난 것은 버림
  const open = useRef(true);

  const run = async (key: string) => {
    setBusy(true);
    const found = await unlock(imageKey, partition, key);
    if (!open.current) return;
    setBusy(false);
    // 이미지를 읽지 못했으면 알림이 뜨므로 창은 닫음
    if (!found || found.state === 'open') onClose();
    else setResult(found);
  };
  const first = useRef(run);
  useEffect(() => {
    open.current = true;
    void first.current('');
    return () => {
      open.current = false;
    };
  }, []);

  const state = result?.state;
  // 어떤 키로도 풀 수 없음
  const refused = !!state && state !== 'need' && state !== 'wrong';
  const asks = state === 'need' || state === 'wrong';
  useEffect(() => {
    if (asks && !busy) field.current?.focus();
  }, [asks, busy]);

  const submit = () => {
    if (secret && asks && !busy) void run(secret);
  };

  return (
    <DialogBox title={t('unlockTitle', { name })} onClose={onClose}>
      {!result ? (
        <Text role="status">{t('unlocking')}</Text>
      ) : refused ? (
        <Problem role="alert">{t(`unlockStates.${state}`)}</Problem>
      ) : (
        <>
          {/* 암호 칸(type=password)은 한글을 입력할 수 없고 48자리를 확인하기도 어려워 글로 받음 */}
          <KeyField
            ref={field}
            value={secret}
            readOnly={busy}
            onChange={(e) => setSecret(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.nativeEvent.isComposing) submit();
            }}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder={t('unlockPlaceholder')}
            aria-label={t('unlockPlaceholder')}
            aria-invalid={state === 'wrong'}
          />
          {result.keyId && (
            <Text>
              {t('recoveryKeyId')}
              <KeyId>{result.keyId}</KeyId>
            </Text>
          )}
          {busy ? (
            <Text role="status">{t('unlocking')}</Text>
          ) : (
            state === 'wrong' && (
              <Problem role="alert">{t('unlockStates.wrong')}</Problem>
            )
          )}
        </>
      )}
      <Actions>
        <ActionBtn type="button" onClick={onClose}>
          {tCommon(refused ? 'close' : 'cancel')}
        </ActionBtn>
        {!refused && (
          <ActionBtn
            type="button"
            $main
            disabled={!secret || !asks || busy}
            onClick={submit}
          >
            {t('unlock')}
          </ActionBtn>
        )}
      </Actions>
    </DialogBox>
  );
};

export default UnlockDialog;
