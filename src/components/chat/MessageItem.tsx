import React from 'react';
import { CheckCheck, Clock, AlertTriangle } from 'lucide-react';
import type { ChatMessage } from '@/types/chat';

interface MessageItemProps {
  message: ChatMessage;
  currentUserId: string;
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

const StatusIcon: React.FC<{ status: ChatMessage['status'] }> = ({ status }) => {
  switch (status) {
    case 'sending':
      return <Clock size={12} className="text-text-secondary opacity-60" />;
    case 'delivered':
      return <CheckCheck size={12} className="text-spotify-green" />;
    case 'failed':
      return <AlertTriangle size={12} className="text-negative-red" />;
  }
};

export const MessageItem: React.FC<MessageItemProps> = ({ message }) => {
  const isMe = message.sender === 'me';

  return (
    /*
     * Outer row: w-full so max-w-[75%] on the bubble is 75% of the
     * actual viewport/container width — not of a shrink-wrapped box.
     * justify-end  → my messages hug the right edge
     * justify-start → partner messages hug the left edge
     */
    <div className={['w-full flex items-end gap-2', isMe ? 'justify-end' : 'justify-start'].join(' ')}>
      <div className={['flex flex-col max-w-[75%]', isMe ? 'items-end' : 'items-start'].join(' ')}>
        <div
          className={[
            'px-4 py-2.5 rounded-2xl text-sm leading-relaxed break-words',
            isMe
              ? 'bg-spotify-green text-black rounded-br-sm font-medium'
              : 'bg-elevated text-text-primary rounded-bl-sm border border-border-dark',
          ].join(' ')}
        >
          {message.text}
        </div>

        {/* Timestamp + status */}
        <div className="flex items-center gap-1 mt-1 px-1">
          <span className="text-[10px] text-text-secondary">{formatTime(message.timestamp)}</span>
          {isMe && <StatusIcon status={message.status} />}
          {message.status === 'failed' && isMe && (
            <span className="text-[10px] text-negative-red">Not delivered</span>
          )}
        </div>
      </div>
    </div>
  );
};
