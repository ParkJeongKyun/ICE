import React, { useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { useMessage } from '@/contexts/MessageContext/MessageContext';
import {
  MessageModalContainer,
  MessageBox,
  MessageIcon,
  MessageContent,
  MessageTitle,
  MessageText,
  CloseButton,
} from './MessageModal.styles';
import XIcon from '@/components/common/Icons/XIcon';
import { statsText } from '@/utils/statsText';
import { MESSAGE_TYPE_ICONS } from '@/utils/messageStyles';

const MessageModal: React.FC = () => {
  const t = useTranslations('messages');
  const { currentMessages, hideMessage } = useMessage();

  const handleClose = useCallback(
    (id: string) => {
      hideMessage(id, false);
    },
    [hideMessage]
  );

  if (currentMessages.length === 0) return null;

  return (
    <MessageModalContainer data-toasts>
      {currentMessages.map((message) => {
        const Icon = MESSAGE_TYPE_ICONS[message.type];
        const info = statsText(message.stats, t);

        return (
          <MessageBox
            key={message.id}
            $type={message.type}
            onClick={() => handleClose(message.id)}
          >
            <MessageIcon $type={message.type}>
              <Icon width={20} height={20} />
            </MessageIcon>
            <MessageContent>
              {message.title && (
                <MessageTitle $type={message.type}>
                  {message.title}
                </MessageTitle>
              )}
              <MessageText>{message.message}</MessageText>
              {info && (
                <MessageText style={{ fontSize: '0.75rem', opacity: 0.85 }}>
                  {info}
                </MessageText>
              )}
            </MessageContent>
            <CloseButton
              onClick={(e) => {
                e.stopPropagation();
                handleClose(message.id);
              }}
              aria-label={t('notifications.close')}
            >
              <XIcon width={16} height={16} />
            </CloseButton>
          </MessageBox>
        );
      })}
    </MessageModalContainer>
  );
};

export default React.memo(MessageModal);
