import React, { useState } from 'react';
import { X, Flag, AlertCircle } from 'lucide-react';
import { useChatStore } from '@/stores/useChatStore';
import { useUIStore } from '@/stores/useUIStore';
import { moderationApi } from '@/api/moderationApi';
import { PillButton } from '@/components/common/PillButton';
import type { AbuseReason } from '@/types/moderation';

const reasons: { value: AbuseReason; label: string }[] = [
  { value: 'HARASSMENT', label: 'Harassment or Bullying' },
  { value: 'SPAM', label: 'Spam or Advertising' },
  { value: 'INAPPROPRIATE_CONTENT', label: 'Inappropriate Content' },
  { value: 'OTHER', label: 'Other' },
];

export const ReportModal: React.FC = () => {
  const { closeModal, addToast } = useUIStore();
  const { conversationId, partnerUserId } = useChatStore();

  const [selectedReason, setSelectedReason] = useState<AbuseReason>('HARASSMENT');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!partnerUserId) {
      setError('Cannot submit report yet — partner ID is not verified. Please wait until they send a message.');
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      await moderationApi.submitReport({
        reportedUserId: partnerUserId,
        conversationId: conversationId,
        reason: selectedReason,
        description: description.trim() || undefined,
      });
      addToast({ type: 'success', message: 'Report submitted. Thank you.', duration: 4000 });
      closeModal();
    } catch {
      setError('Failed to submit report. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Report user"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
    >
      <div className="bg-surface rounded-2xl shadow-heavy w-full max-w-sm border border-border-dark">
        <div className="flex items-center justify-between p-5 border-b border-border-dark">
          <div className="flex items-center gap-2 text-warning-orange">
            <Flag size={18} />
            <h2 className="text-base font-bold text-text-primary">Report Stranger</h2>
          </div>
          <button
            onClick={closeModal}
            className="text-text-secondary hover:text-text-primary transition-colors"
            aria-label="Close report modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4">
          {!partnerUserId && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-warning-orange/10 border border-warning-orange/30 text-warning-orange text-xs">
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span>Please wait until the stranger sends a message to report their account.</span>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-negative-red/10 border border-negative-red/30 text-negative-red text-sm">
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              {error}
            </div>
          )}

          <div>
            <label htmlFor="report-reason" className="block text-xs font-bold uppercase tracking-widest text-text-secondary mb-2">
              Reason
            </label>
            <select
              id="report-reason"
              value={selectedReason}
              onChange={(e) => setSelectedReason(e.target.value as AbuseReason)}
              className="w-full bg-elevated text-text-primary px-3 py-2.5 rounded-lg text-sm shadow-inset-border outline-none focus:ring-2 focus:ring-spotify-green/40"
            >
              {reasons.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="report-description" className="block text-xs font-bold uppercase tracking-widest text-text-secondary mb-2">
              Additional Details <span className="normal-case text-border-dark">(optional)</span>
            </label>
            <textarea
              id="report-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={1000}
              rows={3}
              placeholder="Describe what happened..."
              className="w-full bg-elevated text-text-primary px-3 py-2.5 rounded-lg text-sm shadow-inset-border outline-none focus:ring-2 focus:ring-spotify-green/40 resize-none placeholder:text-text-secondary"
            />
            <p className="text-right text-[10px] text-text-secondary mt-1">{description.length}/1000</p>
          </div>

          <div className="flex gap-3">
            <PillButton type="button" variant="ghost" size="sm" onClick={closeModal} className="flex-1">
              Cancel
            </PillButton>
            <PillButton
              type="submit"
              variant="warning"
              size="sm"
              isLoading={isSubmitting}
              disabled={!partnerUserId || isSubmitting}
              className="flex-1"
            >
              Submit Report
            </PillButton>
          </div>
        </form>
      </div>
    </div>
  );
};
