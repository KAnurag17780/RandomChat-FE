import React, { useRef, useState, useCallback } from 'react';
import { Send } from 'lucide-react';
import { useUIStore } from '@/stores/useUIStore';

interface ChatInputProps {
  onSend: (text: string) => void;
  onTyping: (isTyping: boolean) => void;
  disabled?: boolean;
}

const MAX_TEXT = 2000;

export const ChatInput: React.FC<ChatInputProps> = ({ onSend, onTyping, disabled }) => {
  const [text, setText] = useState('');
  const { rateLimitedUntil } = useUIStore();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const typingActiveRef = useRef(false);
  const typingStopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isRateLimited = rateLimitedUntil !== null && Date.now() < rateLimitedUntil;
  const isSendDisabled = disabled || isRateLimited || text.trim().length === 0 || text.length > MAX_TEXT;

  const adjustHeight = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    adjustHeight();

    // Typing events
    if (!typingActiveRef.current) {
      typingActiveRef.current = true;
      onTyping(true);
    }
    if (typingStopTimerRef.current) clearTimeout(typingStopTimerRef.current);
    typingStopTimerRef.current = setTimeout(() => {
      typingActiveRef.current = false;
      onTyping(false);
    }, 2000);
  };

  const handleSend = useCallback(() => {
    const trimmed = text.trim();
    if (!trimmed || isSendDisabled) return;
    onSend(trimmed);
    setText('');
    // Reset textarea height
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
    // Stop typing
    if (typingStopTimerRef.current) clearTimeout(typingStopTimerRef.current);
    typingActiveRef.current = false;
    onTyping(false);
    textareaRef.current?.focus();
  }, [text, isSendDisabled, onSend, onTyping]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const remaining = MAX_TEXT - text.length;

  return (
    <div className="border-t border-border-dark bg-surface/85 backdrop-blur-md px-4 py-3">
      {isRateLimited && (
        <div className="text-warning-orange text-xs font-semibold mb-2 flex items-center gap-1.5">
          <span>⏱</span> Slow down! You are sending messages too fast.
        </div>
      )}
      <div className="flex items-end gap-3">
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            id="chat-input"
            value={text}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            placeholder="Type a message... (Enter to send, Shift+Enter for newline)"
            rows={1}
            aria-label="Chat message input"
            className={[
              'w-full bg-elevated text-text-primary rounded-xl px-4 py-3 text-sm resize-none',
              'outline-none transition-all duration-150 leading-relaxed',
              'focus:ring-2 focus:ring-spotify-green/50 shadow-inset-border',
              'placeholder:text-text-secondary disabled:opacity-50',
              'max-h-40 overflow-y-auto',
            ].join(' ')}
          />
          {text.length > MAX_TEXT * 0.85 && (
            <span
              className={[
                'absolute bottom-2 right-3 text-[10px]',
                remaining < 0 ? 'text-negative-red' : 'text-text-secondary',
              ].join(' ')}
            >
              {remaining}
            </span>
          )}
        </div>

        <button
          id="chat-send-btn"
          onClick={handleSend}
          disabled={isSendDisabled}
          aria-label="Send message"
          className={[
            'w-10 h-10 rounded-full flex items-center justify-center transition-all shrink-0',
            isSendDisabled
              ? 'bg-elevated text-border-dark cursor-not-allowed'
              : 'bg-spotify-green text-black hover:scale-110 shadow-green-glow',
          ].join(' ')}
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
};
