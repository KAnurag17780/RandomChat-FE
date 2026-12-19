import React, { useEffect, useState } from 'react';
import { PillButton } from '@/components/common/PillButton';

interface SearchingViewProps {
  onCancel: () => void;
}

export const SearchingView: React.FC<SearchingViewProps> = ({ onCancel }) => {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatElapsed = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return m > 0 ? `${m}m ${sec}s` : `${sec}s`;
  };

  return (
    <div className="flex-1 flex items-center justify-center p-6 animate-fade-in">
      <div className="text-center">
        {/* Radar animation */}
        <div className="relative mx-auto w-28 h-28 mb-8 flex items-center justify-center">
          <div className="radar-ring w-full h-full" />
          <div className="radar-ring w-full h-full" />
          <div className="radar-ring w-full h-full" />
          <div className="radar-ring w-full h-full" />
          <div className="relative z-10 w-16 h-16 rounded-full bg-spotify-green/20 border-2 border-spotify-green flex items-center justify-center">
            <div className="w-3 h-3 rounded-full bg-spotify-green shadow-green-glow" />
          </div>
        </div>

        <h2 className="text-xl font-bold text-text-primary mb-2">
          Looking for a Stranger...
        </h2>
        <p className="text-text-secondary text-sm mb-1">
          Searching {formatElapsed(elapsed)}
        </p>
        <p className="text-text-secondary/60 text-xs mb-8">
          We'll match you as soon as someone becomes available
        </p>

        <PillButton
          id="cancel-search-btn"
          variant="outlined"
          size="md"
          onClick={onCancel}
        >
          Cancel Search
        </PillButton>
      </div>
    </div>
  );
};
