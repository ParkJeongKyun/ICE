import React, { useEffect, useRef } from 'react';
import styled from 'styled-components';
import { useTranslations } from 'next-intl';

const Dialog = styled.dialog`
  box-sizing: border-box;
  width: min(340px, calc(100vw - 32px));
  padding: 14px;
  border: 1px solid var(--main-line-color);
  border-radius: 4px;
  box-shadow: 0 2px 10px var(--ice-shadow);
  background: var(--main-bg-color);
  color: var(--main-color);
  font-size: 0.75rem;
  line-height: 1.5;
  text-align: left;

  &::backdrop {
    background: var(--ice-bg-overlay);
  }
`;

const Title = styled.p`
  margin: 0;
  font-size: 0.8rem;
  font-weight: 600;
  /* 이름의 공백을 합치지 않음 (적힌 그대로) */
  white-space: pre-wrap;
  overflow-wrap: anywhere;
`;

const Text = styled.p`
  margin: 6px 0 0;
`;

const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 6px;
  margin-top: 14px;
`;

const ActionBtn = styled.button<{ $main?: boolean }>`
  min-width: 64px;
  padding: 5px 10px;
  border: 1px solid
    ${({ $main }) =>
      $main ? 'var(--ice-main-color)' : 'var(--main-line-color)'};
  border-radius: 4px;
  background: transparent;
  color: ${({ $main }) =>
    $main ? 'var(--ice-main-color)' : 'var(--main-color)'};
  font-size: 0.72rem;
  cursor: pointer;

  &:hover {
    background: var(--main-hover-color);
  }
`;

interface ConfirmDialogProps {
  title: string;
  text?: string;
  /** 하겠다는 단추의 글 */
  action: string;
  onConfirm: () => void;
  /** 취소, Esc, 바깥을 누름, 하고 난 뒤 */
  onClose: () => void;
}

/** 되돌릴 수 없는 일을 하기 전에 한 번 더 확인하는 창 (그리면 열림, 처음 초점은 취소) */
const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  title,
  text,
  action,
  onConfirm,
  onClose,
}) => {
  const t = useTranslations('common');
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    // 닫으면 열었던 자리로 (떼어낸 뒤에는 브라우저가 초점을 되돌리지 못함)
    const before = document.activeElement as HTMLElement | null;
    dialog?.showModal();
    return () => {
      dialog?.close();
      if (before?.isConnected) before.focus();
    };
  }, []);

  return (
    <Dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onMouseDown={(e) => {
        // 창 밖 (창의 여백은 빼고)
        const box = e.currentTarget.getBoundingClientRect();
        if (
          e.clientX < box.left ||
          e.clientX > box.right ||
          e.clientY < box.top ||
          e.clientY > box.bottom
        )
          onClose();
      }}
    >
      <Title>{title}</Title>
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
    </Dialog>
  );
};

export default ConfirmDialog;
