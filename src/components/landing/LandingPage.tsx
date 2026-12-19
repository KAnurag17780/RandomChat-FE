import React, { useEffect, useState } from 'react';
import {
  Radio,
  Users,
  Zap,
  ArrowRight,
  SkipForward,
  Ban,
  Flag,
  Headphones,
  CheckCheck,
  MoreHorizontal,
  ArrowUp,
  MessageSquare,
  BadgeCheck,
  History,
  Shield,
  Lock,
} from 'lucide-react';
import type { AuthTab } from '@/stores/useUIStore';

interface LandingPageProps {
  onOpenAuth: (tab: AuthTab) => void;
  isModalOpen?: boolean;
}

interface PreviewStranger {
  name: string;
  handle: string;
  initial: string;
  avatar: string;
  bio: string;
  tags: string[];
  incomingText: string;
  replyText: string;
}

const PREVIEW_STRANGERS: PreviewStranger[] = [
  {
    name: 'Mira Waves',
    handle: '@mira_waves',
    initial: 'M',
    avatar:
      'https://lh3.googleusercontent.com/aida/ALJJyrC51_ufkAfSE57vh3JSh0kHaAkFw-wEb67A-Hs1DotusO1kK4VONB9WoeUfpO9m1rLEhp1Bh1K0Er4APyeEkIbuHotaPWZhacXNf9VZCdmH7gc_EWvTx47Ou3A_sBjRKZyXPJ1EF2yuZhRwFsDFNa_o187I3NTRFdWoXDS4UhaJy3rmZe8f5rrcUrVLy0XAarIGc_-y1czCMjF9L2VQovjBh1geArJVGdhpxubCBAhR0F2Kbw',
    bio: 'Collecting late-night synthwave playlists and indie sci-fi recs. Always up for a 5-minute music swap.',
    tags: ['Synthwave', 'Indie Film', 'Lo-Fi'],
    incomingText: 'Hey! Saw we both tagged Music. What track have you had on repeat this week?',
    replyText: 'Mostly midnight lo-fi and ambient electronic while coding. You?',
  },
  {
    name: 'Kai Synth',
    handle: '@kai_synth',
    initial: 'K',
    avatar:
      'https://lh3.googleusercontent.com/aida/ALJJyrDYU3Z-rGc7QYwFaZhN7zSAc8HoWzPFVOd7AYxWGoEfTCETDF5grzlG3v9TWnih1pAv64iXp_KaRV7FMChtzxsa9d3eh0A-5wSYmBHfcfSLQtyd8-u2eD1Bo6bC3lcpJ7jTBw-hyVscu60MSvvNkfN354T9kSXHqCi9bnKDRzFYFJKKKKi1uv485Sc4EAlZ2D_0bJEwehT602tqrlu-Zys5Pd2oQmD1Xs3i1P1vMeiLM4xSCQ',
    bio: 'Bedroom producer and co-op RPG fan. Looking for people to trade underrated ambient tracks with.',
    tags: ['Ambient', 'Co-op RPG', 'Synth'],
    incomingText: 'Just dropped into the queue—any good late-night album recommendations?',
    replyText: 'Definitely check out Boards of Canada if you like warm analog synths.',
  },
];

const SHARED_TAGS = ['Music', 'Gaming', 'Late-Night Talks'] as const;

export const LandingPage: React.FC<LandingPageProps> = ({ onOpenAuth, isModalOpen = false }) => {
  const [strangerIdx, setStrangerIdx] = useState(0);
  const [showProfileCard, setShowProfileCard] = useState(false);
  const [failedAvatars, setFailedAvatars] = useState<Record<string, boolean>>({});
  const [activeTag, setActiveTag] = useState<string>('Music');

  const currentStranger = PREVIEW_STRANGERS[strangerIdx];

  // Press Enter on landing page to jump into auth (unless a modal or button/input is focused)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isModalOpen) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'A') return;
      if (e.key === 'Enter') {
        e.preventDefault();
        onOpenAuth('login');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen, onOpenAuth]);

  const handleCycleStranger = () => {
    setStrangerIdx((prev) => (prev + 1) % PREVIEW_STRANGERS.length);
  };

  return (
    <div className="relative z-10 min-h-screen flex flex-col">
      {/* Top Site Navigation */}
      <header className="sticky top-0 z-30 bg-base/80 backdrop-blur-md border-b border-border-dark/30">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <a
            href="#top"
            className="inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-spotify-green rounded-full pr-2"
          >
            <span className="w-9 h-9 rounded-full bg-spotify-green text-black flex items-center justify-center shrink-0 shadow-green-glow">
              <Radio size={18} aria-hidden="true" />
            </span>
            <span className="font-bold text-lg tracking-tight">
              <span className="text-spotify-green">Random</span>
              <span className="text-text-primary">Chat</span>
            </span>
          </a>

          <div className="flex items-center gap-2">
            <button
              id="landing-header-signin-btn"
              type="button"
              onClick={() => onOpenAuth('login')}
              className="inline-flex items-center justify-center bg-elevated hover:bg-card text-text-primary border border-border-dark rounded-full px-5 py-2 text-xs sm:text-sm font-bold uppercase tracking-[1.4px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-spotify-green"
            >
              Sign In
            </button>
            <button
              id="landing-header-getstarted-btn"
              type="button"
              onClick={() => onOpenAuth('register')}
              className="hidden sm:inline-flex items-center justify-center gap-2 bg-spotify-green hover:bg-spotify-green-dark text-black rounded-full px-6 py-2 text-sm font-bold uppercase tracking-[1.5px] transition-colors duration-150 shadow-green-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text-primary"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="relative z-10 flex-1">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-6 pt-12 pb-16 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Brand Pitch & Primary CTA */}
            <div className="lg:col-span-6 flex flex-col items-start gap-6 animate-fade-in">
              <h1 className="text-[32px] leading-[38px] md:text-[48px] md:leading-[54px] font-bold tracking-[-0.5px] text-text-primary text-balance">
                Talk to Strangers. Stay Anonymous.
              </h1>

              <p className="text-base leading-6 text-text-secondary max-w-prose">
                Anonymously connect with people around the world in real-time 1-to-1 chats. No followers. No judgement. Just conversation.
              </p>

              {/* 3 Signature Circular Pill Badges */}
              <div className="flex flex-wrap items-center gap-8 pt-1">
                <div className="flex flex-col items-center gap-1.5">
                  <span className="w-11 h-11 rounded-full bg-elevated border border-border-dark/60 flex items-center justify-center text-spotify-green">
                    <Users size={18} aria-hidden="true" />
                  </span>
                  <span className="text-xs font-bold tracking-[0.4px] text-text-secondary uppercase">
                    Anonymous
                  </span>
                </div>
                <div className="flex flex-col items-center gap-1.5">
                  <span className="w-11 h-11 rounded-full bg-elevated border border-border-dark/60 flex items-center justify-center text-spotify-green">
                    <Zap size={18} aria-hidden="true" />
                  </span>
                  <span className="text-xs font-bold tracking-[0.4px] text-text-secondary uppercase">
                    Instant
                  </span>
                </div>
                <div className="flex flex-col items-center gap-1.5">
                  <span className="w-11 h-11 rounded-full bg-elevated border border-border-dark/60 flex items-center justify-center text-spotify-green">
                    <Radio size={18} aria-hidden="true" />
                  </span>
                  <span className="text-xs font-bold tracking-[0.4px] text-text-secondary uppercase">
                    Random
                  </span>
                </div>
              </div>

              {/* Primary CTA Row */}
              <div className="flex flex-col items-start gap-3 pt-2">
                <div className="flex flex-wrap items-center gap-4">
                  <button
                    id="hero-match-btn"
                    type="button"
                    onClick={() => onOpenAuth('login')}
                    className="inline-flex items-center justify-center gap-2.5 bg-spotify-green hover:bg-spotify-green-dark text-black rounded-full px-8 py-4 text-sm font-bold uppercase tracking-[1.5px] transition-colors duration-150 shadow-green-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text-primary"
                  >
                    <Zap size={17} aria-hidden="true" />
                    <span>Find a Stranger</span>
                    <ArrowRight size={17} aria-hidden="true" />
                  </button>

                  <button
                    id="hero-create-account-btn"
                    type="button"
                    onClick={() => onOpenAuth('register')}
                    className="inline-flex items-center justify-center gap-2 bg-elevated hover:bg-card text-text-primary rounded-full px-6 py-4 text-sm font-bold uppercase tracking-[1.5px] border border-border-dark/70 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-spotify-green"
                  >
                    Create Account
                  </button>
                </div>

                <p className="text-xs text-text-secondary flex items-center gap-1.5 pl-1">
                  <span>Press</span>
                  <kbd className="font-mono text-xs font-semibold bg-elevated text-text-primary px-2 py-0.5 rounded border border-border-light">
                    Enter
                  </kbd>
                  <span>to jump into the live queue</span>
                </p>
              </div>
            </div>

            {/* Right Column: Interactive Live Chat & Interest Tags Preview */}
            <div className="lg:col-span-6 animate-fade-in">
              <div className="relative bg-surface/95 backdrop-blur-sm rounded-xl p-6 flex flex-col gap-4 shadow-heavy border border-border-dark/40">
                {/* Chat Session Header */}
                <div className="flex items-center justify-between gap-4 pb-2">
                  <button
                    id="partner-profile-toggle"
                    type="button"
                    onClick={() => setShowProfileCard((prev) => !prev)}
                    aria-expanded={showProfileCard}
                    className="flex items-center gap-3 text-left rounded-full pr-4 py-1 hover:bg-elevated transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-spotify-green"
                  >
                    <div
                      role="img"
                      aria-label="Partner avatar"
                      className="w-10 h-10 rounded-full bg-card overflow-hidden flex items-center justify-center shrink-0 border border-border-dark/60"
                    >
                      {!failedAvatars[currentStranger.handle] ? (
                        <img
                          src={currentStranger.avatar}
                          alt={`${currentStranger.name} pseudonymous avatar`}
                          className="w-full h-full object-cover"
                          onError={() =>
                            setFailedAvatars((prev) => ({
                              ...prev,
                              [currentStranger.handle]: true,
                            }))
                          }
                        />
                      ) : (
                        <span className="text-sm font-bold text-spotify-green">
                          {currentStranger.initial}
                        </span>
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-text-primary">
                          {currentStranger.name}
                        </span>
                        <span
                          role="status"
                          aria-label="Online"
                          className="inline-block w-2.5 h-2.5 rounded-full bg-spotify-green shadow-green-glow"
                        />
                      </div>
                      <p className="font-mono text-xs font-semibold text-text-secondary">
                        {currentStranger.handle}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      id="preview-next-btn"
                      type="button"
                      onClick={handleCycleStranger}
                      title="Preview next stranger"
                      className="inline-flex items-center gap-1.5 bg-elevated hover:bg-card text-text-primary rounded-full px-4 py-2 text-xs font-bold uppercase tracking-[0.4px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-spotify-green"
                    >
                      <span>Next</span>
                      <SkipForward size={14} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenAuth('login')}
                      aria-label="Block user"
                      title="Sign in to chat & block"
                      className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-elevated hover:bg-card text-negative-red transition-colors duration-150"
                    >
                      <Ban size={16} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenAuth('login')}
                      aria-label="Report abuse"
                      title="Sign in to chat & report"
                      className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-elevated hover:bg-card text-warning-orange transition-colors duration-150"
                    >
                      <Flag size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Collapsible Pseudonymous Profile Card Popover */}
                {showProfileCard && (
                  <div
                    id="partner-profile-card"
                    className="bg-card rounded-lg p-4 flex flex-col gap-2.5 border border-border-dark/60 animate-fade-in"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold tracking-[0.4px] text-spotify-green uppercase">
                        Pseudonymous Profile Card
                      </span>
                      <span className="text-xs text-text-secondary">Email hidden</span>
                    </div>
                    <p className="text-sm text-text-muted leading-relaxed">
                      {currentStranger.bio}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {currentStranger.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-xs font-bold bg-elevated text-text-primary rounded-full px-3 py-1"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Shared Interest Tags Strip */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs text-text-secondary pr-1">Profile tags:</span>
                  {SHARED_TAGS.map((tag) => {
                    const isSelected = activeTag === tag;
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setActiveTag(tag)}
                        className={[
                          'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold transition-colors duration-150',
                          isSelected
                            ? 'bg-card text-text-primary border border-spotify-green/50'
                            : 'bg-elevated hover:bg-card text-text-secondary hover:text-text-primary border border-transparent',
                        ].join(' ')}
                      >
                        {tag === 'Music' && (
                          <Headphones size={13} className="text-spotify-green" aria-hidden="true" />
                        )}
                        <span>{tag}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Live Chat Messages */}
                <div className="flex flex-col gap-2.5 py-2">
                  <div className="flex justify-start">
                    <div className="bg-elevated text-text-primary rounded-xl rounded-bl-sm px-4 py-2.5 max-w-sm">
                      <p className="text-sm leading-relaxed">{currentStranger.incomingText}</p>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <div className="bg-spotify-green text-black rounded-xl rounded-br-sm px-4 py-2.5 max-w-sm">
                      <p className="text-sm font-bold leading-relaxed">
                        {currentStranger.replyText}
                      </p>
                      <div className="flex items-center justify-end gap-1 pt-1 opacity-80">
                        <span className="text-[11px] tabular-nums font-semibold">00:18</span>
                        <CheckCheck size={13} aria-hidden="true" />
                      </div>
                    </div>
                  </div>

                  {/* Typing Indicator */}
                  <div className="flex items-center gap-1.5 text-text-secondary pt-1">
                    <MoreHorizontal size={16} className="text-spotify-green" aria-hidden="true" />
                    <span className="text-xs">
                      {currentStranger.handle.replace('@', '')} is typing...
                    </span>
                  </div>
                </div>

                {/* Simulated Message Input Bar */}
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="w-full flex items-center gap-2 bg-elevated hover:bg-card rounded-full pl-5 pr-2 py-2 border border-border-dark transition-colors duration-150 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-spotify-green"
                >
                  <span className="text-sm text-text-secondary flex-1">
                    Say hello to a stranger...
                  </span>
                  <span className="w-8 h-8 rounded-full bg-spotify-green text-black flex items-center justify-center shrink-0">
                    <ArrowUp size={16} aria-hidden="true" />
                  </span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Core Features Section (All 6 Features) */}
        <section id="features" className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
          <div className="flex flex-col gap-2 mb-10 max-w-2xl">
            <h2 className="text-[28px] leading-[34px] md:text-[36px] md:leading-[42px] font-bold tracking-[-0.25px] text-text-primary text-balance">
              Built for Fast, Private 1-to-1 Conversations
            </h2>
            <p className="text-base leading-6 text-text-secondary">
              Everything you need to meet someone new in seconds—and stay in control of your identity, history, and safety.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {/* Feature 1 */}
            <article className="h-full bg-surface/90 hover:bg-card rounded-xl p-7 transition-colors duration-150 shadow-medium border border-border-dark/30 flex flex-col gap-2.5">
              <div className="flex items-center gap-2.5 text-spotify-green">
                <Zap size={18} aria-hidden="true" />
                <h3 className="text-lg font-semibold text-text-primary">
                  Instant 1-to-1 Random Matching
                </h3>
              </div>
              <p className="text-sm leading-relaxed text-text-secondary">
                Jump into a live queue with a single click or press Enter and get paired immediately with someone new. Not a fit? Hit Next to skip and rematch right away.
              </p>
            </article>

            {/* Feature 2 */}
            <article className="h-full bg-surface/90 hover:bg-card rounded-xl p-7 transition-colors duration-150 shadow-medium border border-border-dark/30 flex flex-col gap-2.5">
              <div className="flex items-center gap-2.5 text-spotify-green">
                <MessageSquare size={18} aria-hidden="true" />
                <h3 className="text-lg font-semibold text-text-primary">
                  Real-Time Messaging &amp; Typing Indicators
                </h3>
              </div>
              <p className="text-sm leading-relaxed text-text-secondary">
                Low-latency WebSocket chat with live typing indicators, message delivery confirmations, and automatic reconnection if your network drops.
              </p>
            </article>

            {/* Feature 3 */}
            <article className="h-full bg-surface/90 hover:bg-card rounded-xl p-7 transition-colors duration-150 shadow-medium border border-border-dark/30 flex flex-col gap-2.5">
              <div className="flex items-center gap-2.5 text-spotify-green">
                <BadgeCheck size={18} aria-hidden="true" />
                <h3 className="text-lg font-semibold text-text-primary">
                  Pseudonymous Profiles &amp; Interest Tags
                </h3>
              </div>
              <p className="text-sm leading-relaxed text-text-secondary">
                Your email stays private while you customize your display name, avatar image, bio, and interest tags. Click a partner&apos;s name in chat to view their profile card, or look up users by @username.
              </p>
            </article>

            {/* Feature 4 */}
            <article className="h-full bg-surface/90 hover:bg-card rounded-xl p-7 transition-colors duration-150 shadow-medium border border-border-dark/30 flex flex-col gap-2.5">
              <div className="flex items-center gap-2.5 text-spotify-green">
                <History size={18} aria-hidden="true" />
                <h3 className="text-lg font-semibold text-text-primary">
                  Persistent Chat History
                </h3>
              </div>
              <p className="text-sm leading-relaxed text-text-secondary">
                Revisit past conversations anytime from the History drawer with timestamps, session outcomes, and paginated message loading.
              </p>
            </article>

            {/* Feature 5 */}
            <article
              id="safety"
              className="h-full bg-surface/90 hover:bg-card rounded-xl p-7 transition-colors duration-150 shadow-medium border border-border-dark/30 flex flex-col gap-2.5"
            >
              <div className="flex items-center gap-2.5 text-warning-orange">
                <Shield size={18} aria-hidden="true" />
                <h3 className="text-lg font-semibold text-text-primary">
                  Built-In Safety &amp; Moderation
                </h3>
              </div>
              <p className="text-sm leading-relaxed text-text-secondary">
                Stay in control with one-click user blocking—preventing future rematches in either direction and unblockable anytime—plus abuse reporting for Harassment, Spam, Inappropriate Content, or Other.
              </p>
            </article>

            {/* Feature 6 */}
            <article className="h-full bg-surface/90 hover:bg-card rounded-xl p-7 transition-colors duration-150 shadow-medium border border-border-dark/30 flex flex-col gap-2.5">
              <div className="flex items-center gap-2.5 text-info-blue">
                <Lock size={18} aria-hidden="true" />
                <h3 className="text-lg font-semibold text-text-primary">
                  Full Account Control &amp; Privacy
                </h3>
              </div>
              <p className="text-sm leading-relaxed text-text-secondary">
                Session-secured accounts with instant sign-out and password-confirmed account deletion that scrubs your profile data, ends active chats, and revokes sessions immediately.
              </p>
            </article>
          </div>
        </section>

        {/* Bottom Conversion Band */}
        <section id="how-it-works" className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
          <div className="bg-surface/95 rounded-2xl p-8 md:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 shadow-heavy border border-border-dark/40">
            <div className="flex flex-col gap-2 max-w-xl">
              <h2 className="text-[28px] leading-[34px] md:text-[36px] md:leading-[42px] font-bold tracking-[-0.25px] text-text-primary text-balance">
                Ready to meet someone new?
              </h2>
              <p className="text-base leading-6 text-text-secondary">
                Create your pseudonym in seconds, pick a few interest tags, and jump straight into your first 1-to-1 conversation.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <button
                id="landing-bottom-create-btn"
                type="button"
                onClick={() => onOpenAuth('register')}
                className="inline-flex items-center justify-center gap-2 bg-spotify-green hover:bg-spotify-green-dark text-black rounded-full px-8 py-4 text-sm font-bold uppercase tracking-[1.5px] transition-colors duration-150 shadow-green-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text-primary"
              >
                <span>Create Free Account</span>
                <ArrowRight size={17} aria-hidden="true" />
              </button>
              <button
                id="landing-bottom-signin-btn"
                type="button"
                onClick={() => onOpenAuth('login')}
                className="inline-flex items-center justify-center gap-2 bg-elevated hover:bg-card text-text-primary border border-border-light rounded-full px-6 py-4 text-sm font-bold uppercase tracking-[1.5px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text-primary"
              >
                Sign In
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border-dark/30 bg-base/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-spotify-green text-black flex items-center justify-center shrink-0">
              <Radio size={12} aria-hidden="true" />
            </span>
            <span className="text-sm font-bold text-text-primary">RandomChat</span>
            <span className="text-xs text-text-secondary">· Anonymous 1-to-1 Matchmaking</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
