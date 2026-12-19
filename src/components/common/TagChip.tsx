import React from 'react';
import { X } from 'lucide-react';

interface TagChipProps {
  label: string;
  onRemove?: () => void;
  className?: string;
}

export const TagChip: React.FC<TagChipProps> = ({ label, onRemove, className = '' }) => {
  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 px-3 py-1 rounded-pill text-xs font-semibold',
        'bg-elevated border border-border-dark text-text-secondary',
        'transition-colors',
        className,
      ].join(' ')}
    >
      {label}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="hover:text-negative-red transition-colors rounded-full focus:outline-none"
          aria-label={`Remove ${label}`}
        >
          <X size={12} />
        </button>
      )}
    </span>
  );
};
