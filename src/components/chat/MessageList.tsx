import React, { useRef, useEffect } from 'react';
import { useChatStore } from '@/stores/useChatStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { MessageItem } from './MessageItem';

export const MessageList: React.FC = () => {
  const { messages, isPartnerTyping } = useChatStore();
  const { user } = useAuthStore();
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isPartnerTyping]);

  if (messages.length === 0 && !isPartnerTyping) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-text-secondary text-sm text-center px-6">
          Say hello! This conversation is just getting started. 👋
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-2 min-h-0">
      {messages.map((msg) => (
        <MessageItem key={msg.id} message={msg} currentUserId={user?.userId ?? ''} />
      ))}

      {/* Partner typing indicator */}
      {isPartnerTyping && (
        <div className="flex items-end gap-2 self-start animate-fade-in">
          <div className="bg-elevated rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1">
            <span className="typing-dot" />
            <span className="typing-dot" />
            <span className="typing-dot" />
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
};
