import React, { useEffect, useState } from 'react';
import { X, Clock, ChevronDown, ChevronRight, MessageSquare, User, Loader2 } from 'lucide-react';
import { useUIStore } from '@/stores/useUIStore';
import { useChatStore } from '@/stores/useChatStore';
import { historyApi } from '@/api/historyApi';
import { useAuthStore } from '@/stores/useAuthStore';
import type { ConversationDTO, MessageDTO } from '@/types/moderation';

const EndedReasonLabel: Record<string, string> = {
  NEXT: 'Skipped',
  LEAVE: 'Left',
  DISCONNECT: 'Disconnected',
};

interface ConversationRowProps {
  conv: ConversationDTO;
  currentUserId: string;
  partnerName: string | null;
}

const ConversationRow: React.FC<ConversationRowProps> = ({ conv, currentUserId, partnerName }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<MessageDTO[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const toggleOpen = () => {
    if (!isOpen && messages.length === 0) {
      setIsLoading(true);
      historyApi
        .getConversationMessages(conv.conversationId, 0, 50)
        .then((data) => {
          setMessages(data);
          if (data.length < 50) {
            setHasMore(false);
          }
          setIsLoading(false);
        })
        .catch(() => setIsLoading(false));
    }
    setIsOpen((v) => !v);
  };

  const loadMore = async () => {
    setIsLoadingMore(true);
    const nextPage = page + 1;
    try {
      const more = await historyApi.getConversationMessages(conv.conversationId, nextPage, 50);
      if (more.length < 50) {
        setHasMore(false);
      }
      setMessages((prev) => {
        const existingIds = new Set(prev.map((m) => m.messageId));
        const filtered = more.filter((m) => !existingIds.has(m.messageId));
        return [...prev, ...filtered];
      });
      setPage(nextPage);
    } catch {
      // Failed to load more
    } finally {
      setIsLoadingMore(false);
    }
  };

  const duration = conv.endedAt && conv.startedAt
    ? Math.round((new Date(conv.endedAt).getTime() - new Date(conv.startedAt).getTime()) / 1000)
    : null;

  return (
    <div className="border border-border-dark rounded-lg overflow-hidden">
      <button
        onClick={toggleOpen}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 bg-elevated hover:bg-card transition-colors text-left"
      >
        <div className="min-w-0 flex-1">
          {/* Partner name row */}
          <div className="flex items-center gap-2 mb-0.5">
            <User size={11} className="text-text-secondary shrink-0" />
            <span className="text-xs font-bold text-text-primary truncate">
              {partnerName ?? 'Stranger'}
            </span>
          </div>
          {/* Date + status badges */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] text-text-secondary">
              {new Date(conv.startedAt).toLocaleDateString()} ·{' '}
              {new Date(conv.startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
            {conv.endedReason && (
              <span className="text-[10px] px-2 py-0.5 rounded-pill bg-card border border-border-dark text-text-secondary">
                {EndedReasonLabel[conv.endedReason] ?? conv.endedReason}
              </span>
            )}
            {duration !== null && (
              <span className="text-[10px] text-text-secondary">{duration}s</span>
            )}
          </div>
        </div>
        {isOpen ? <ChevronDown size={14} className="text-text-secondary shrink-0" /> : <ChevronRight size={14} className="text-text-secondary shrink-0" />}
      </button>

      {isOpen && (
        <div className="bg-base border-t border-border-dark max-h-56 overflow-y-auto p-3 flex flex-col gap-2">
          {isLoading && <p className="text-text-secondary text-xs text-center py-4">Loading messages...</p>}
          {!isLoading && messages.length === 0 && (
            <p className="text-text-secondary text-xs text-center py-4">No messages in this conversation.</p>
          )}
          {messages.map((msg) => {
            const isMe = msg.senderId === currentUserId;
            return (
              <div key={msg.messageId} className={['flex flex-col gap-0.5', isMe ? 'items-end' : 'items-start'].join(' ')}>
                {/* Sender label */}
                <span className="text-[9px] text-text-secondary px-1">
                  {isMe ? 'You' : (partnerName ?? 'Stranger')}
                </span>
                <div className={[
                  'max-w-[80%] px-3 py-2 rounded-xl text-xs',
                  isMe ? 'bg-spotify-green text-black rounded-br-sm' : 'bg-elevated text-text-primary rounded-bl-sm border border-border-dark',
                ].join(' ')}>
                  {msg.text}
                </div>
              </div>
            );
          })}

          {hasMore && messages.length >= 50 && (
            <div className="pt-1">
              <button
                onClick={loadMore}
                disabled={isLoadingMore}
                className="w-full py-1.5 px-3 rounded-md bg-elevated hover:bg-card border border-border-dark text-xs text-spotify-green flex items-center justify-center gap-1.5 font-medium transition-colors disabled:opacity-50"
              >
                {isLoadingMore ? (
                  <>
                    <Loader2 size={12} className="animate-spin" />
                    <span>Loading more messages...</span>
                  </>
                ) : (
                  <span>Load more messages</span>
                )}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const HistoryDrawer: React.FC = () => {
  const { closeDrawer } = useUIStore();
  const { user } = useAuthStore();
  const conversationPartnerNames = useChatStore((s) => s.conversationPartnerNames);
  const [conversations, setConversations] = useState<ConversationDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    historyApi.getConversations().then((data) => {
      setConversations(data.sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()));
      setIsLoading(false);
    }).catch(() => setIsLoading(false));
  }, []);

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={closeDrawer} aria-hidden="true" />
      <aside
        role="complementary"
        aria-label="Chat history"
        className="fixed right-0 top-0 h-full w-full max-w-sm bg-surface border-l border-border-dark z-50 flex flex-col shadow-heavy animate-slide-in-right"
      >
        <div className="flex items-center justify-between p-5 border-b border-border-dark shrink-0">
          <div className="flex items-center gap-2">
            <Clock size={18} className="text-spotify-green" />
            <h2 className="text-base font-bold text-text-primary">Chat History</h2>
          </div>
          <button onClick={closeDrawer} className="text-text-secondary hover:text-text-primary transition-colors" aria-label="Close history drawer">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
          {isLoading ? (
            <p className="text-text-secondary text-sm text-center py-10">Loading history...</p>
          ) : conversations.length === 0 ? (
            <div className="text-center py-10">
              <MessageSquare size={40} className="text-border-dark mx-auto mb-3" />
              <p className="text-text-secondary text-sm">No past conversations yet.</p>
              <p className="text-text-secondary text-xs mt-1">Start chatting to see your history here.</p>
            </div>
          ) : (
            conversations.map((conv) => (
              <ConversationRow
                key={conv.conversationId}
                conv={conv}
                currentUserId={user?.userId ?? ''}
                partnerName={conversationPartnerNames[conv.conversationId] ?? null}
              />
            ))
          )}
        </div>
      </aside>
    </>
  );
};
