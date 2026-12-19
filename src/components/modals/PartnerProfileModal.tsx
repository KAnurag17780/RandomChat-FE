import React, { useEffect, useState } from 'react';
import { X, Tag, FileText } from 'lucide-react';
import { useUIStore } from '@/stores/useUIStore';
import { useChatStore } from '@/stores/useChatStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { profileApi } from '@/api/profileApi';
import type { UserProfileDTO } from '@/types/profile';
import { parseInterests } from '@/types/profile';

export const PartnerProfileModal: React.FC = () => {
  const { closeModal } = useUIStore();
  const partner = useChatStore((s) => s.partner);
  const currentUser = useAuthStore((s) => s.user);
  const [publicProfile, setPublicProfile] = useState<UserProfileDTO | null>(null);

  // Guard: if partner matches logged-in user, reject to prevent leaking own profile
  const isSelf = Boolean(
    partner &&
      currentUser &&
      ((partner.userId && partner.userId === currentUser.userId) ||
        (!partner.userId &&
          (partner.displayName === currentUser.displayName ||
            partner.displayName === currentUser.username))),
  );

  useEffect(() => {
    if (isSelf || !partner) {
      setPublicProfile(null);
      return;
    }

    // Prefer lookup by unique username if available
    const targetUsername = partner.username || (partner.displayName !== 'Stranger' ? partner.displayName : null);

    if (targetUsername && targetUsername !== currentUser?.username) {
      profileApi
        .getPublicProfile(targetUsername)
        .then((profile) => {
          // Extra safety guard: ensure fetched profile is not the current user's
          if (profile && profile.username !== currentUser?.username && profile.displayName !== currentUser?.displayName) {
            setPublicProfile(profile);
          }
        })
        .catch(() => {
          // Silently ignore 404 (custom displayName doesn't match username)
          // Fallback to WebSocket payload data
        });
    }
  }, [partner, currentUser, isSelf]);

  const displayName = isSelf ? 'Stranger' : (publicProfile?.displayName || partner?.displayName || 'Stranger');
  const username = isSelf ? null : (publicProfile?.username || partner?.username || null);
  const avatarUrl = isSelf ? null : (publicProfile?.avatarUrl ?? partner?.avatarUrl ?? null);
  const bio = isSelf ? null : (publicProfile?.bio ?? partner?.bio ?? null);
  const rawInterests = isSelf ? null : (publicProfile?.interests ?? partner?.interests ?? null);
  const interests = parseInterests(rawInterests);
  const avatarLetter = displayName[0]?.toUpperCase() ?? '?';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={closeModal}
      aria-modal="true"
      role="dialog"
      aria-label="Partner Profile"
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

      {/* Modal card */}
      <div
        className="relative w-full max-w-sm bg-surface border border-border-dark rounded-2xl shadow-2xl animate-fade-in overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close */}
        <button
          onClick={closeModal}
          aria-label="Close profile"
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-elevated border border-border-dark flex items-center justify-center hover:bg-card hover:border-border-light transition-all z-10"
        >
          <X size={14} className="text-text-secondary" />
        </button>

        {/* ── Header banner ───────────────────────────────── */}
        <div className="bg-gradient-to-br from-spotify-green/20 via-elevated to-elevated px-6 pt-8 pb-6 flex flex-col items-center gap-2 border-b border-border-dark">
          {/* Avatar */}
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={displayName}
              className="w-20 h-20 rounded-full object-cover border-2 border-spotify-green shadow-green-glow"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-card border-2 border-border-dark flex items-center justify-center text-3xl font-black text-text-primary">
              {avatarLetter}
            </div>
          )}

          {/* Name & username */}
          <div className="text-center">
            <h2 className="text-xl font-black text-text-primary leading-tight">{displayName}</h2>
            {username && username !== displayName && (
              <p className="text-xs text-text-secondary mt-0.5">@{username}</p>
            )}
          </div>

          {/* Live badge */}
          <div className="flex items-center gap-1.5 bg-spotify-green/10 border border-spotify-green/30 rounded-pill px-3 py-1 mt-1">
            <span className="w-1.5 h-1.5 rounded-full bg-spotify-green shadow-green-glow" />
            <span className="text-[10px] font-bold text-spotify-green uppercase tracking-widest">
              Chatting with you
            </span>
          </div>
        </div>

        {/* ── Body ────────────────────────────────────────── */}
        <div className="px-6 py-5 flex flex-col gap-5">
          {/* Bio */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5 text-text-secondary">
              <FileText size={12} />
              <span className="text-[10px] font-bold uppercase tracking-widest">Bio</span>
            </div>
            {bio && bio.trim() ? (
              <p className="text-sm text-text-primary leading-relaxed">{bio}</p>
            ) : (
              <p className="text-sm text-text-secondary italic">No bio shared.</p>
            )}
          </div>

          {/* Interests */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5 text-text-secondary">
              <Tag size={12} />
              <span className="text-[10px] font-bold uppercase tracking-widest">Interests</span>
            </div>
            {interests.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {interests.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-pill bg-spotify-green/10 border border-spotify-green/20 text-xs font-semibold text-spotify-green"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-text-secondary italic">No interests listed.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
