import React from 'react';
import { useTranslations } from 'next-intl';
import DialogBox, { ActionBtn, Actions, Text } from './DialogBox';

interface ConfirmDialogProps {
  title: string;
  text?: string;
  /** 하겠다는 단추의 글 */
  action: string;
  onConfirm: () => void;
  /** 취소, Esc, 바깥을 누름, 하고 난 뒤 */
  onClose: () => void;
}

/** 되돌릴 수 없는 일을 하기 전에 한 번 더 확인하는 창 (처음 초점은 취소) */
const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  title,
  text,
  action,
  onConfirm,
  onClose,
}) => {
  const t = useTranslations('common');
  return (
    <DialogBox title={title} onClose={onClose}>
      {text && <Text>{text}</Text>}
      <Actions>
        <ActionBtn type="button" onClick={onClose}>
          {t('cancel')}
        </ActionBtn>
        <ActionBtn
          type="button"
          $main
          onClick={() => {
            onConfirm();
            onClose();
          }}
        >
          {action}
        </ActionBtn>
      </Actions>
    </DialogBox>
  );
};

export default ConfirmDialog;
