import React, { useState } from 'react';
import { X, Search, Tag, FileText, Calendar, Loader2, AlertCircle } from 'lucide-react';
import { useUIStore } from '@/stores/useUIStore';
import { profileApi } from '@/api/profileApi';
import type { UserProfileDTO } from '@/types/profile';
import { parseInterests } from '@/types/profile';
import { PillButton } from '@/components/common/PillButton';

export const SearchDrawer: React.FC = () => {
  const { closeDrawer } = useUIStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [lastSearched, setLastSearched] = useState('');
  const [profile, setProfile] = useState<UserProfileDTO | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUsername = searchTerm.trim().replace(/^@/, '');
    if (!cleanUsername) return;

    setIsLoading(true);
    setError(null);
    setProfile(null);
    setLastSearched(cleanUsername);

    try {
      const data = await profileApi.getPublicProfile(cleanUsername);
      setProfile(data);
    } catch {
      setError(`User "@${cleanUsername}" not found.`);
    } finally {
      setIsLoading(false);
    }
  };

  const interests = profile ? parseInterests(profile.interests) : [];
  const avatarLetter = (profile?.displayName || profile?.username || '?')[0]?.toUpperCase();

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
        aria-label="User search"
        className="fixed right-0 top-0 h-full w-full max-w-sm bg-surface border-l border-border-dark z-50 flex flex-col shadow-heavy animate-slide-in-right"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border-dark shrink-0">
          <div className="flex items-center gap-2">
            <Search size={18} className="text-spotify-green" />
            <h2 className="text-base font-bold text-text-primary">Find Users</h2>
          </div>
          <button
            onClick={closeDrawer}
            className="text-text-secondary hover:text-text-primary transition-colors"
            aria-label="Close search drawer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Search Bar Form */}
        <div className="p-5 border-b border-border-dark shrink-0">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary font-mono text-sm">
                @
              </span>
              <input
                id="search-username-input"
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="username"
                maxLength={30}
                autoFocus
                className="w-full bg-elevated text-text-primary pl-7 pr-3 py-2 rounded-lg text-sm shadow-inset-border outline-none focus:ring-2 focus:ring-spotify-green/40 placeholder:text-text-secondary"
              />
            </div>
            <PillButton
              type="submit"
              variant="primary"
              size="sm"
              disabled={!searchTerm.trim() || isLoading}
              isLoading={isLoading}
            >
              Search
            </PillButton>
          </form>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-5 flex flex-col">
          {/* Initial state */}
          {!isLoading && !profile && !error && (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-12 px-4">
              <div className="w-14 h-14 rounded-full bg-elevated border border-border-dark flex items-center justify-center text-border-light mb-3">
                <Search size={24} className="text-text-secondary" />
              </div>
              <h3 className="text-sm font-bold text-text-primary mb-1">Search Public Profiles</h3>
              <p className="text-xs text-text-secondary max-w-[220px]">
                Enter an exact account username to view their public profile and interests.
              </p>
            </div>
          )}

          {/* Loading state */}
          {isLoading && (
            <div className="flex-1 flex flex-col items-center justify-center py-12 text-text-secondary gap-3">
              <Loader2 size={24} className="animate-spin text-spotify-green" />
              <p className="text-xs font-medium">Looking up @{lastSearched}...</p>
            </div>
          )}

          {/* Error / Not Found state */}
          {!isLoading && error && (
            <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
              <div className="w-12 h-12 rounded-full bg-negative-red/10 border border-negative-red/30 flex items-center justify-center text-negative-red mb-3">
                <AlertCircle size={22} />
              </div>
              <p className="text-sm font-bold text-text-primary mb-1">{error}</p>
              <p className="text-xs text-text-secondary max-w-[240px]">
                Please check the spelling. Usernames are unique identifiers.
              </p>
            </div>
          )}

          {/* Profile Result Card */}
          {!isLoading && profile && (
            <div className="bg-elevated border border-border-dark rounded-xl overflow-hidden shadow-lg animate-fade-in flex flex-col">
              {/* Profile Top Banner */}
              <div className="bg-gradient-to-br from-spotify-green/20 via-card to-card p-5 flex flex-col items-center gap-2 border-b border-border-dark text-center">
                {profile.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt={profile.displayName}
                    className="w-16 h-16 rounded-full object-cover border-2 border-spotify-green shadow-green-glow"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-elevated border-2 border-border-dark flex items-center justify-center text-2xl font-black text-text-primary">
                    {avatarLetter}
                  </div>
                )}
                <div>
                  <h3 className="text-base font-bold text-text-primary leading-tight">
                    {profile.displayName || profile.username}
                  </h3>
                  <p className="text-xs text-spotify-green font-mono mt-0.5">@{profile.username}</p>
                </div>

                {profile.createdAt && (
                  <div className="flex items-center gap-1.5 text-[11px] text-text-secondary mt-1">
                    <Calendar size={12} />
                    <span>
                      Member since{' '}
                      {new Date(profile.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                )}
              </div>

              {/* Profile Details */}
              <div className="p-4 flex flex-col gap-4">
                {/* Bio */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-1.5 text-text-secondary">
                    <FileText size={12} />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Bio</span>
                  </div>
                  {profile.bio && profile.bio.trim() ? (
                    <p className="text-xs text-text-primary leading-relaxed bg-surface p-2.5 rounded-lg border border-border-dark">
                      {profile.bio}
                    </p>
                  ) : (
                    <p className="text-xs text-text-secondary italic">No bio shared.</p>
                  )}
                </div>

                {/* Interests */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-1.5 text-text-secondary">
                    <Tag size={12} />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Interests</span>
                  </div>
                  {interests.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {interests.map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-0.5 rounded-pill bg-spotify-green/10 border border-spotify-green/20 text-xs font-semibold text-spotify-green"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-text-secondary italic">No interests listed.</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
