import React, { useEffect, useState, KeyboardEvent } from 'react';
import { X, User, Save, Ban, Trash2, ChevronDown, ChevronRight, Loader2, AlertTriangle } from 'lucide-react';
import { useUIStore } from '@/stores/useUIStore';
import { useProfileStore } from '@/stores/useProfileStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { moderationApi } from '@/api/moderationApi';
import { ApiException } from '@/api/client';
import { TagChip } from '@/components/common/TagChip';
import { PillButton } from '@/components/common/PillButton';
import type { BlockDTO } from '@/types/moderation';

// ── Blocked Users Section ────────────────────────────────────────────────────

const BlockedUsersSection: React.FC = () => {
  const { addToast } = useUIStore();
  const [isOpen, setIsOpen] = useState(false);
  const [blocks, setBlocks] = useState<BlockDTO[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasFetched, setHasFetched] = useState(false);
  const [unblockingId, setUnblockingId] = useState<string | null>(null);

  const toggle = () => {
    if (!isOpen && !hasFetched) {
      setIsLoading(true);
      moderationApi.getBlocks().then((data) => {
        setBlocks(data);
        setIsLoading(false);
        setHasFetched(true);
      }).catch(() => {
        setIsLoading(false);
        setHasFetched(true);
      });
    }
    setIsOpen((v) => !v);
  };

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
    <div className="border border-border-dark rounded-lg overflow-hidden">
      {/* Collapsible header */}
      <button
        onClick={toggle}
        className="w-full flex items-center justify-between gap-2 px-4 py-3 bg-elevated hover:bg-card transition-colors text-left"
      >
        <div className="flex items-center gap-2">
          <Ban size={14} className="text-negative-red" />
          <span className="text-sm font-bold text-text-primary">Blocked Users</span>
          {blocks.length > 0 && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-negative-red/15 text-negative-red font-bold">
              {blocks.length}
            </span>
          )}
        </div>
        {isOpen
          ? <ChevronDown size={14} className="text-text-secondary shrink-0" />
          : <ChevronRight size={14} className="text-text-secondary shrink-0" />
        }
      </button>

      {/* Body */}
      {isOpen && (
        <div className="border-t border-border-dark bg-base">
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-6 text-text-secondary">
              <Loader2 size={16} className="animate-spin" />
              <span className="text-xs">Loading blocked users...</span>
            </div>
          ) : blocks.length === 0 ? (
            <p className="text-text-secondary text-xs text-center py-6">
              You haven't blocked anyone yet.
            </p>
          ) : (
            <ul className="flex flex-col divide-y divide-border-dark">
              {blocks.map((b) => (
                <li
                  key={b.blockedUserId}
                  className="flex items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-mono text-text-secondary truncate max-w-[180px]">
                      {b.blockedUserId}
                    </p>
                    <p className="text-[10px] text-text-secondary mt-0.5">
                      Blocked {new Date(b.blockedAt).toLocaleDateString(undefined, {
                        day: 'numeric', month: 'short', year: 'numeric',
                      })}
                    </p>
                  </div>
                  <button
                    onClick={() => handleUnblock(b.blockedUserId)}
                    disabled={unblockingId === b.blockedUserId}
                    className="shrink-0 flex items-center gap-1 text-xs font-semibold text-negative-red hover:text-negative-red/70 disabled:opacity-50 transition-colors"
                    aria-label={`Unblock ${b.blockedUserId}`}
                  >
                    {unblockingId === b.blockedUserId
                      ? <Loader2 size={12} className="animate-spin" />
                      : <Trash2 size={12} />
                    }
                    Unblock
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

// ── Delete Account Section ───────────────────────────────────────────────────

const DeleteAccountSection: React.FC = () => {
  const { closeDrawer, addToast } = useUIStore();
  const { deleteAccount } = useAuthStore();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleCancel = () => {
    setIsConfirmOpen(false);
    setPassword('');
    setDeleteError(null);
  };

  const handleConfirmDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setDeleteError('Please enter your password to confirm.');
      return;
    }

    setIsDeleting(true);
    setDeleteError(null);
    try {
      await deleteAccount(password);
      addToast({ type: 'info', message: 'Your account has been deleted.', duration: 4000 });
      closeDrawer();
    } catch (err) {
      const message =
        err instanceof ApiException
          ? err.message
          : 'Failed to delete account. Please try again.';
      setDeleteError(message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="border border-negative-red/30 rounded-lg overflow-hidden bg-negative-red/5">
      {!isConfirmOpen ? (
        <button
          id="profile-delete-account-btn"
          type="button"
          onClick={() => setIsConfirmOpen(true)}
          className="w-full flex items-center justify-between gap-2 px-4 py-3 hover:bg-negative-red/10 transition-colors text-left"
        >
          <div className="flex items-center gap-2">
            <Trash2 size={14} className="text-negative-red" />
            <span className="text-sm font-bold text-negative-red">Delete Account</span>
          </div>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-negative-red/80">
            Permanent
          </span>
        </button>
      ) : (
        <form onSubmit={handleConfirmDelete} className="p-4 flex flex-col gap-3">
          <div className="flex items-start gap-2 text-negative-red">
            <AlertTriangle size={16} className="shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed">
              <p className="font-bold">Confirm Account Deletion</p>
              <p className="text-text-secondary mt-0.5">
                This permanently disables your account, clears your profile info, and ends any active chat.
              </p>
            </div>
          </div>

          {deleteError && (
            <p className="text-negative-red text-xs bg-negative-red/10 border border-negative-red/30 rounded-lg px-3 py-2">
              {deleteError}
            </p>
          )}

          <div>
            <label
              htmlFor="delete-account-password"
              className="block text-[10px] font-bold uppercase tracking-widest text-text-secondary mb-1"
            >
              Confirm Password
            </label>
            <input
              id="delete-account-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              disabled={isDeleting}
              autoFocus
              className="w-full bg-elevated text-text-primary px-3 py-2 rounded-lg text-sm shadow-inset-border outline-none focus:ring-2 focus:ring-negative-red/50 placeholder:text-text-secondary"
            />
          </div>

          <div className="flex gap-2">
            <PillButton
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleCancel}
              disabled={isDeleting}
              className="flex-1"
            >
              Cancel
            </PillButton>
            <PillButton
              id="profile-confirm-delete-btn"
              type="submit"
              variant="danger"
              size="sm"
              isLoading={isDeleting}
              disabled={!password.trim() || isDeleting}
              className="flex-1"
            >
              <Trash2 size={13} />
              Delete
            </PillButton>
          </div>
        </form>
      )}
    </div>
  );
};

// ── Profile Drawer ───────────────────────────────────────────────────────────

export const ProfileDrawer: React.FC = () => {
  const { closeDrawer, addToast } = useUIStore();
  const { profile, interestTags, isLoading, isSaving, error, loadProfile, saveProfile, addInterestTag, removeInterestTag } = useProfileStore();
  const { user } = useAuthStore();

  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [tagInput, setTagInput] = useState('');

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName ?? '');
      setBio(profile.bio ?? '');
      setAvatarUrl(profile.avatarUrl ?? '');
    }
  }, [profile]);

  const handleTagKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === 'Enter' || e.key === ',') && tagInput.trim()) {
      e.preventDefault();
      addInterestTag(tagInput.trim().replace(/,$/, ''));
      setTagInput('');
    }
    if (e.key === 'Backspace' && tagInput === '' && interestTags.length > 0) {
      removeInterestTag(interestTags[interestTags.length - 1]);
    }
  };

  const handleSave = async () => {
    try {
      await saveProfile({
        displayName,
        bio,
        avatarUrl: avatarUrl.trim() || null,
      });
      addToast({ type: 'success', message: 'Profile updated!', duration: 3000 });
      closeDrawer();
    } catch {
      // Error is shown below
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm animate-fade-in"
        onClick={closeDrawer}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <aside
        role="complementary"
        aria-label="Profile editor"
        className="fixed right-0 top-0 h-full w-full max-w-sm bg-surface border-l border-border-dark z-50 flex flex-col shadow-heavy animate-slide-in-right"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border-dark shrink-0">
          <div className="flex items-center gap-2">
            <User size={18} className="text-spotify-green" />
            <h2 className="text-base font-bold text-text-primary">My Profile</h2>
          </div>
          <button onClick={closeDrawer} className="text-text-secondary hover:text-text-primary transition-colors" aria-label="Close profile drawer">
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-5">
          {/* Avatar placeholder / preview */}
          <div className="flex items-center gap-4">
            {avatarUrl.trim() ? (
              <img
                src={avatarUrl.trim()}
                alt={displayName || user?.username || 'Avatar'}
                className="w-16 h-16 rounded-full object-cover border-2 border-spotify-green shadow-green-glow"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-elevated border-2 border-border-dark flex items-center justify-center text-2xl font-black text-text-secondary">
                {(displayName || user?.username || '?')[0]?.toUpperCase()}
              </div>
            )}
            <div>
              <p className="font-bold text-text-primary">{displayName || user?.displayName}</p>
              <p className="text-sm text-text-secondary">@{user?.username}</p>
            </div>
          </div>

          {error && (
            <p className="text-negative-red text-sm bg-negative-red/10 border border-negative-red/30 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          {/* Display Name */}
          <div>
            <label htmlFor="profile-displayname" className="block text-xs font-bold uppercase tracking-widest text-text-secondary mb-1.5">
              Display Name
            </label>
            <input
              id="profile-displayname"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={50}
              placeholder="Your display name"
              className="w-full bg-elevated text-text-primary px-4 py-2.5 rounded-lg text-sm shadow-inset-border outline-none focus:ring-2 focus:ring-spotify-green/40"
            />
            <p className="text-right text-[10px] text-text-secondary mt-1">{displayName.length}/50</p>
          </div>

          {/* Avatar URL */}
          <div>
            <label htmlFor="profile-avatar" className="block text-xs font-bold uppercase tracking-widest text-text-secondary mb-1.5">
              Avatar URL <span className="normal-case font-normal text-border-dark">(optional image link)</span>
            </label>
            <input
              id="profile-avatar"
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://example.com/avatar.png"
              maxLength={2048}
              className="w-full bg-elevated text-text-primary px-4 py-2.5 rounded-lg text-sm shadow-inset-border outline-none focus:ring-2 focus:ring-spotify-green/40"
            />
          </div>

          {/* Bio */}
          <div>
            <label htmlFor="profile-bio" className="block text-xs font-bold uppercase tracking-widest text-text-secondary mb-1.5">
              Bio
            </label>
            <textarea
              id="profile-bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={500}
              rows={3}
              placeholder="Tell strangers a little about yourself..."
              className="w-full bg-elevated text-text-primary px-4 py-2.5 rounded-lg text-sm shadow-inset-border outline-none focus:ring-2 focus:ring-spotify-green/40 resize-none placeholder:text-text-secondary"
            />
            <p className="text-right text-[10px] text-text-secondary mt-1">{bio.length}/500</p>
          </div>

          {/* Interests */}
          <div>
            <label htmlFor="profile-interests" className="block text-xs font-bold uppercase tracking-widest text-text-secondary mb-1.5">
              Interests
              <span className="normal-case font-normal text-border-dark ml-1">(displayed on your profile)</span>
            </label>
            <div className="flex flex-wrap gap-2 p-3 bg-elevated rounded-lg shadow-inset-border min-h-[48px] focus-within:ring-2 focus-within:ring-spotify-green/40">
              {interestTags.map((tag) => (
                <TagChip key={tag} label={tag} onRemove={() => removeInterestTag(tag)} />
              ))}
              <input
                id="profile-interests"
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
                placeholder={interestTags.length === 0 ? 'gaming, music, books...' : ''}
                className="bg-transparent text-text-primary text-sm outline-none min-w-[100px] flex-1 placeholder:text-text-secondary"
              />
            </div>
            <p className="text-[10px] text-text-secondary mt-1">Press Enter or comma to add a tag</p>
          </div>

          {/* ── Blocked Users ─────────────────────────────────────── */}
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-text-secondary mb-2">
              Moderation
            </p>
            <BlockedUsersSection />
          </div>

          {/* ── Danger Zone ───────────────────────────────────────── */}
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-negative-red/80 mb-2">
              Danger Zone
            </p>
            <DeleteAccountSection />
          </div>
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-border-dark flex gap-3 shrink-0">
          <PillButton variant="ghost" size="sm" onClick={closeDrawer} className="flex-1">
            Cancel
          </PillButton>
          <PillButton
            variant="primary"
            size="sm"
            onClick={handleSave}
            isLoading={isSaving || isLoading}
            className="flex-1"
          >
            <Save size={14} />
            Save Profile
          </PillButton>
        </div>
      </aside>
    </>
  );
};
