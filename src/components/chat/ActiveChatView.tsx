import React from 'react';
import { PartnerHeader } from './PartnerHeader';
import { MessageList } from './MessageList';
import { ChatInput } from './ChatInput';

interface ActiveChatViewProps {
  onSend: (text: string) => void;
  onTyping: (isTyping: boolean) => void;
  onSkip: () => void;
}

export const ActiveChatView: React.FC<ActiveChatViewProps> = ({
  onSend,
  onTyping,
  onSkip,
}) => {
  return (
    <div className="flex-1 flex flex-col min-h-0 animate-fade-in">
      <PartnerHeader onSkip={onSkip} />
      <MessageList />
      <ChatInput onSend={onSend} onTyping={onTyping} />
    </div>
  );
};
