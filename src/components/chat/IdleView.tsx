import React from 'react';
import { Radio, Users, Zap } from 'lucide-react';
import { PillButton } from '@/components/common/PillButton';

interface IdleViewProps {
  onFindStranger: () => void;
}

export const IdleView: React.FC<IdleViewProps> = ({ onFindStranger }) => {
  return (
    <div className="flex-1 flex items-center justify-center p-6">
      <div className="text-center max-w-md w-full animate-fade-in">
        {/* Animated logo circle */}
        <div className="relative mx-auto w-24 h-24 mb-8">
          <div className="absolute inset-0 rounded-full bg-spotify-green/10 animate-ping" />
          <div className="relative w-24 h-24 rounded-full bg-spotify-green/20 border border-spotify-green/30 flex items-center justify-center">
            <Radio size={36} className="text-spotify-green" />
          </div>
        </div>

        <h1 className="text-3xl font-black text-text-primary mb-2 tracking-tight">
          Talk to Strangers
        </h1>
        <p className="text-text-secondary text-base mb-8 leading-relaxed">
          Anonymously connect with people around the world in real-time 1-to-1 chats.
          No followers. No judgement. Just conversation.
        </p>

        {/* Features */}
        <div className="flex justify-center gap-6 mb-8">
          <div className="flex flex-col items-center gap-1.5">
            <div className="w-10 h-10 rounded-full bg-elevated border border-border-dark flex items-center justify-center">
              <Users size={18} className="text-spotify-green" />
            </div>
            <span className="text-xs text-text-secondary font-semibold uppercase tracking-wider">Anonymous</span>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <div className="w-10 h-10 rounded-full bg-elevated border border-border-dark flex items-center justify-center">
              <Zap size={18} className="text-spotify-green" />
            </div>
            <span className="text-xs text-text-secondary font-semibold uppercase tracking-wider">Instant</span>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <div className="w-10 h-10 rounded-full bg-elevated border border-border-dark flex items-center justify-center">
              <Radio size={18} className="text-spotify-green" />
            </div>
            <span className="text-xs text-text-secondary font-semibold uppercase tracking-wider">Random</span>
          </div>
        </div>

        <PillButton
          id="find-stranger-btn"
          variant="primary"
          size="lg"
          onClick={onFindStranger}
          className="w-full max-w-xs mx-auto"
        >
          Find a Stranger →
        </PillButton>

        <p className="mt-4 text-xs text-text-secondary">
          Press <kbd className="bg-elevated border border-border-dark px-1.5 py-0.5 rounded text-text-primary font-mono">Enter</kbd> to start
        </p>
      </div>
    </div>
  );
};
