import React, { useCallback, useRef, useState } from 'react';
import { Flag, Ban, AlertTriangle } from 'lucide-react';
import { useChatStore } from '@/stores/useChatStore';
import { useUIStore } from '@/stores/useUIStore';
import { moderationApi } from '@/api/moderationApi';

interface PartnerHeaderProps {
  onSkip: () => void;
}

export const PartnerHeader: React.FC<PartnerHeaderProps> = ({ onSkip }) => {
  const { partner, isPartnerTyping, partnerUserId } = useChatStore();
  const { openModal, addToast } = useUIStore();
  const [isBlocking, setIsBlocking] = useState(false);
  const [skipConfirm, setSkipConfirm] = useState(false);
  const skipConfirmTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSkipClick = useCallback(() => {
    if (skipConfirm) {
      onSkip();
      setSkipConfirm(false);
      if (skipConfirmTimerRef.current) clearTimeout(skipConfirmTimerRef.current);
    } else {
      setSkipConfirm(true);
      skipConfirmTimerRef.current = setTimeout(() => setSkipConfirm(false), 2000);
    }
  }, [skipConfirm, onSkip]);

  const handleBlock = useCallback(async () => {
    if (!partnerUserId) {
      addToast({
        type: 'warning',
        message: "Cannot block yet — wait for the stranger to send a message first.",
        duration: 4000,
      });
      return;
    }
    setIsBlocking(true);
    try {
      await moderationApi.blockUser(partnerUserId);
      addToast({ type: 'success', message: 'User blocked.', duration: 3000 });
      onSkip();
    } catch {
      addToast({ type: 'error', message: 'Could not block user.', duration: 3000 });
    } finally {
      setIsBlocking(false);
    }
  }, [partnerUserId, addToast, onSkip]);

  return (
    <div className="bg-elevated/85 backdrop-blur-md border-b border-border-dark px-4 py-3 flex items-center justify-between gap-3 shrink-0">
      {/* Partner info */}
      <div className="flex items-center gap-3 min-w-0">
        {partner?.avatarUrl ? (
          <img
            src={partner.avatarUrl}
            alt={partner.displayName ?? 'Stranger'}
            className="w-9 h-9 rounded-full object-cover border border-border-dark shrink-0"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = 'none';
            }}
          />
        ) : (
          <div className="w-9 h-9 rounded-full bg-card border border-border-dark flex items-center justify-center shrink-0 font-bold text-sm text-text-secondary">
            {partner?.displayName?.[0]?.toUpperCase() ?? 'S'}
          </div>
        )}
        <div className="min-w-0 flex flex-col">
          {/* Clickable partner name — opens profile modal */}
          <button
            onClick={() => openModal('partner-profile')}
            title="View partner profile"
            className="text-sm font-bold text-text-primary hover:text-spotify-green transition-colors text-left leading-tight truncate max-w-[180px]"
          >
            {partner?.displayName ?? 'Stranger'}
          </button>
          {/* Status row */}
          <div className="flex items-center gap-1.5 h-4 mt-0.5">
            {isPartnerTyping ? (
              <span className="text-xs text-spotify-green flex items-center gap-1 animate-fade-in">
                <span className="typing-dot !bg-spotify-green" />
                <span className="typing-dot !bg-spotify-green" />
                <span className="typing-dot !bg-spotify-green" />
                <span className="ml-1">typing...</span>
              </span>
            ) : (
              <span className="text-[10px] text-text-secondary uppercase tracking-widest">
                Connected
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Report */}
        <button
          id="chat-report-btn"
          onClick={() => openModal('report')}
          title="Report this user"
          aria-label="Report stranger"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-pill text-xs font-semibold text-text-secondary hover:text-warning-orange hover:bg-warning-orange/10 border border-transparent hover:border-warning-orange/30 transition-all"
        >
          <Flag size={13} />
          <span className="hidden sm:inline">Report</span>
        </button>

        {/* Block */}
        <button
          id="chat-block-btn"
          onClick={handleBlock}
          disabled={isBlocking}
          title={partnerUserId ? 'Block this user' : 'Block (send message first)'}
          aria-label="Block stranger"
          className={[
            'flex items-center gap-1.5 px-3 py-1.5 rounded-pill text-xs font-semibold transition-all border',
            partnerUserId
              ? 'text-text-secondary hover:text-negative-red hover:bg-negative-red/10 border-transparent hover:border-negative-red/30'
              : 'text-border-dark border-border-dark cursor-help',
          ].join(' ')}
        >
          {!partnerUserId && <AlertTriangle size={11} className="text-warning-orange" />}
          <Ban size={13} />
          <span className="hidden sm:inline">Block</span>
        </button>

        {/* Skip / Next */}
        <button
          id="chat-skip-btn"
          onClick={handleSkipClick}
          aria-label="Skip to next stranger"
          className={[
            'flex items-center gap-1.5 px-4 py-1.5 rounded-pill text-xs font-bold uppercase tracking-wider transition-all border',
            skipConfirm
              ? 'bg-negative-red text-white border-negative-red animate-pulse'
              : 'bg-warning-orange/10 text-warning-orange border-warning-orange/40 hover:bg-warning-orange hover:text-black',
          ].join(' ')}
        >
          {skipConfirm ? 'Confirm Skip!' : 'Next →'}
        </button>
      </div>
    </div>
  );
};
