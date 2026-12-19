import React from 'react';
import { Radio, User, Clock, Search, LogOut } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';
import { useProfileStore } from '@/stores/useProfileStore';
import { useUIStore } from '@/stores/useUIStore';

export const Header: React.FC = () => {
  const { user, logout } = useAuthStore();
  const profile = useProfileStore((s) => s.profile);
  const { openDrawer } = useUIStore();

  return (
    <header className="relative h-16 bg-surface/85 backdrop-blur-md border-b border-border-dark flex items-center justify-between px-4 md:px-6 shrink-0 z-20">
      {/* Logo */}
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-spotify-green flex items-center justify-center shadow-green-glow">
          <Radio size={16} className="text-black" />
        </div>
        <span className="font-black text-lg tracking-tight hidden sm:inline">
          <span className="text-spotify-green">Random</span>
          <span className="text-text-primary">Chat</span>
        </span>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-2">
        {user && (
          <>
            {/* User chip */}
            <div className="hidden md:flex items-center gap-2 bg-elevated rounded-pill px-3 py-1.5 border border-border-dark">
              <span className="w-2 h-2 rounded-full bg-spotify-green shadow-green-glow" />
              <span className="text-sm font-semibold text-text-primary truncate max-w-[120px]">
                {user.displayName}
              </span>
            </div>

            {/* Profile button */}
            <button
              id="header-profile-btn"
              onClick={() => openDrawer('profile')}
              title="Edit Profile"
              aria-label="Open profile drawer"
              className="w-9 h-9 rounded-full bg-elevated border border-border-dark flex items-center justify-center hover:bg-card hover:border-border-light transition-all overflow-hidden"
            >
              {profile?.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.displayName || user.displayName || 'Profile'}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.display = 'none';
                  }}
                />
              ) : (
                <User size={16} className="text-text-secondary" />
              )}
            </button>

            {/* Search button */}
            <button
              id="header-search-btn"
              onClick={() => openDrawer('search')}
              title="Search Users"
              aria-label="Open user search drawer"
              className="w-9 h-9 rounded-full bg-elevated border border-border-dark flex items-center justify-center hover:bg-card hover:border-border-light transition-all"
            >
              <Search size={16} className="text-text-secondary hover:text-spotify-green transition-colors" />
            </button>

            {/* History button */}
            <button
              id="header-history-btn"
              onClick={() => openDrawer('history')}
              title="Chat History"
              aria-label="Open history drawer"
              className="w-9 h-9 rounded-full bg-elevated border border-border-dark flex items-center justify-center hover:bg-card hover:border-border-light transition-all"
            >
              <Clock size={16} className="text-text-secondary" />
            </button>

            {/* Logout button */}
            <button
              id="header-logout-btn"
              onClick={() => logout()}
              title="Log Out"
              aria-label="Log out"
              className="w-9 h-9 rounded-full bg-elevated border border-border-dark flex items-center justify-center hover:bg-negative-red/10 hover:border-negative-red/40 hover:text-negative-red transition-all"
            >
              <LogOut size={16} className="text-text-secondary" />
            </button>
          </>
        )}
      </div>
    </header>
  );
};
