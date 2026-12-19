import React from 'react';
import { useChatStore } from '@/stores/useChatStore';
import { useWebSocketChat } from '@/hooks/useWebSocketChat';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { IdleView } from './IdleView';
import { SearchingView } from './SearchingView';
import { ActiveChatView } from './ActiveChatView';
import { PartnerLeftView } from './PartnerLeftView';

export const ChatContainer: React.FC = () => {
  const { status } = useChatStore();
  const { findMatch, sendMessage, sendTyping, skipPartner, cancelSearch, leaveChat } =
    useWebSocketChat();

  useKeyboardShortcuts({
    chatStatus: status,
    onNext: skipPartner,
    onFindStranger: findMatch,
  });

  switch (status) {
    case 'IDLE':
      return <IdleView onFindStranger={findMatch} />;

    case 'SEARCHING':
      return <SearchingView onCancel={cancelSearch} />;

    case 'MATCHED':
      return (
        <ActiveChatView
          onSend={sendMessage}
          onTyping={sendTyping}
          onSkip={skipPartner}
        />
      );

    case 'PARTNER_LEFT':
      return (
        <PartnerLeftView
          onFindStranger={findMatch}
          onLeave={leaveChat}
        />
      );

    default:
      return <IdleView onFindStranger={findMatch} />;
  }
};
