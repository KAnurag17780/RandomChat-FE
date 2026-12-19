import React, { useEffect, useState } from 'react';
import { X, Ban, Trash2 } from 'lucide-react';
import { useUIStore } from '@/stores/useUIStore';
import { moderationApi } from '@/api/moderationApi';
import type { BlockDTO } from '@/types/moderation';
import { PillButton } from '@/components/common/PillButton';

export const BlockedUsersModal: React.FC = () => {
  const { closeModal, addToast } = useUIStore();
  const [blocks, setBlocks] = useState<BlockDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [unblockingId, setUnblockingId] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    moderationApi.getBlocks().then((data) => {
      setBlocks(data);
      setIsLoading(false);
    }).catch(() => setIsLoading(false));
  }, []);

  const handleUnblock = async (userId: string) => {
    setUnblockingId(userId);
    try {
      await moderationApi.unblockUser(userId);
      setBlocks((prev) => prev.filter((b) => b.blockedUserId !== userId));
      addToast({ type: 'success', message: 'User unblocked.', duration: 3000 });
    } catch {
      addToast({ type: 'error', message: 'Could not unblock user.', duration: 3000 });
    } finally {
      setUnblockingId(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Blocked users"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
    >
      <div className="bg-surface rounded-2xl shadow-heavy w-full max-w-sm border border-border-dark">
        <div className="flex items-center justify-between p-5 border-b border-border-dark">
          <div className="flex items-center gap-2">
            <Ban size={18} className="text-negative-red" />
            <h2 className="text-base font-bold text-text-primary">Blocked Users</h2>
          </div>
          <button onClick={closeModal} className="text-text-secondary hover:text-text-primary transition-colors" aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="p-5 max-h-80 overflow-y-auto">
          {isLoading ? (
            <p className="text-text-secondary text-sm text-center py-6">Loading...</p>
          ) : blocks.length === 0 ? (
            <p className="text-text-secondary text-sm text-center py-6">
              You haven't blocked anyone yet.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {blocks.map((b) => (
                <li
                  key={b.blockedUserId}
                  className="flex items-center justify-between gap-3 bg-elevated rounded-lg px-3 py-2.5 border border-border-dark"
                >
                  <div>
                    <p className="text-sm font-mono text-text-secondary truncate max-w-[180px]">
                      {b.blockedUserId}
                    </p>
                    <p className="text-[10px] text-text-secondary mt-0.5">
                      Blocked {new Date(b.blockedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={() => handleUnblock(b.blockedUserId)}
                    disabled={unblockingId === b.blockedUserId}
                    className="shrink-0 flex items-center gap-1 text-xs text-negative-red hover:text-negative-red/70 transition-colors"
                    aria-label={`Unblock user ${b.blockedUserId}`}
                  >
                    <Trash2 size={13} />
                    Unblock
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="p-4 border-t border-border-dark">
          <PillButton variant="ghost" size="sm" onClick={closeModal} className="w-full">
            Close
          </PillButton>
        </div>
      </div>
    </div>
  );
};
