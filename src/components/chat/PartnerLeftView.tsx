import React from 'react';
import { WifiOff, SkipForward, LogOut } from 'lucide-react';
import { useChatStore } from '@/stores/useChatStore';
import { PillButton } from '@/components/common/PillButton';
import type { PartnerLeftReason } from '@/types/chat';

interface PartnerLeftViewProps {
  onFindStranger: () => void;
  onLeave: () => void;
}

const reasonLabels: Record<PartnerLeftReason, { label: string; icon: React.ReactNode }> = {
  NEXT: { label: 'skipped to the next stranger', icon: <SkipForward size={20} /> },
  LEAVE: { label: 'left the chat', icon: <LogOut size={20} /> },
  DISCONNECT: { label: 'disconnected', icon: <WifiOff size={20} /> },
};

export const PartnerLeftView: React.FC<PartnerLeftViewProps> = ({
  onFindStranger,
  onLeave,
}) => {
  const { partnerLeftReason, partner } = useChatStore();
  const reason = partnerLeftReason ?? 'DISCONNECT';
  const { label, icon } = reasonLabels[reason];

  return (
    <div className="flex-1 flex items-center justify-center p-6 animate-fade-in">
      <div className="text-center max-w-sm w-full">
        <div className="w-16 h-16 rounded-full bg-elevated border border-border-dark flex items-center justify-center mx-auto mb-6 text-text-secondary">
          {icon}
        </div>

        <h2 className="text-xl font-bold text-text-primary mb-2">
          Stranger Disconnected
        </h2>
        <p className="text-text-secondary text-sm mb-8">
          <span className="text-text-muted font-semibold">
            {partner?.displayName ?? 'Stranger'}
          </span>{' '}
          {label}.
        </p>

        <div className="flex flex-col gap-3">
          <PillButton
            id="find-new-stranger-btn"
            variant="primary"
            size="lg"
            onClick={onFindStranger}
            className="w-full"
          >
            Find New Stranger
          </PillButton>
          <p className="text-xs text-text-secondary">
            Press <kbd className="bg-elevated border border-border-dark px-1.5 py-0.5 rounded text-text-primary font-mono">Enter</kbd> to continue
          </p>
          <PillButton
            id="go-idle-btn"
            variant="ghost"
            size="sm"
            onClick={onLeave}
            className="w-full"
          >
            Go back to home
          </PillButton>
        </div>
      </div>
    </div>
  );
};
