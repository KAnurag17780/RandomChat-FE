import React, { useEffect, useState } from 'react';
import { Mail, Lock, User as UserIcon, Eye, EyeOff, AlertCircle, X } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';
import { useUIStore, type AuthTab } from '@/stores/useUIStore';
import { PillButton } from '@/components/common/PillButton';

type Tab = AuthTab;

interface FieldError {
  email?: string;
  password?: string;
  username?: string;
}

function validateEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

function validateUsername(v: string) {
  return /^[a-zA-Z0-9_-]{3,30}$/.test(v);
}

export const AuthModal: React.FC = () => {
  const { closeModal, authInitialTab } = useUIStore();
  const { login, register, isLoading, error, clearError } = useAuthStore();

  const [tab, setTab] = useState<Tab>(authInitialTab);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '', username: '' });
  const [fieldErrors, setFieldErrors] = useState<FieldError>({});

  useEffect(() => {
    setTab(authInitialTab);
    setFieldErrors({});
    clearError();
  }, [authInitialTab, clearError]);

  const updateField = (field: keyof typeof formData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    clearError();
  };

  const validate = (): boolean => {
    const errors: FieldError = {};
    if (!validateEmail(formData.email)) errors.email = 'Enter a valid email address.';
    if (formData.password.length < 8) errors.password = 'Password must be at least 8 characters.';
    if (tab === 'register' && !validateUsername(formData.username)) {
      errors.username = 'Username: 3–30 chars, letters, numbers, _ and - only.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      if (tab === 'login') {
        await login({ email: formData.email, password: formData.password });
      } else {
        await register({ email: formData.email, password: formData.password, username: formData.username });
      }
      closeModal();
    } catch {
      // Error is handled in store
    }
  };

  const switchTab = (t: Tab) => {
    setTab(t);
    setFieldErrors({});
    clearError();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Authentication"
      onClick={closeModal}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-surface rounded-2xl shadow-heavy w-full max-w-md border border-border-dark overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-start justify-between p-6 pb-0">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-spotify-green font-black text-2xl tracking-tight">RC</span>
              <span className="text-text-primary font-black text-xl">RandomChat</span>
            </div>
            <p className="text-text-secondary text-sm">Talk to strangers. Stay anonymous.</p>
          </div>
          <button
            type="button"
            onClick={closeModal}
            aria-label="Close authentication modal"
            className="text-text-secondary hover:text-text-primary transition-colors p-1 rounded-full hover:bg-elevated"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mx-6 mt-6 bg-elevated rounded-pill p-1">
          {(['login', 'register'] as Tab[]).map((t) => (
            <button
              key={t}
              type="button"
              id={`auth-tab-${t}`}
              onClick={() => switchTab(t)}
              className={[
                'flex-1 py-2 px-4 rounded-pill text-sm font-bold uppercase tracking-wider transition-all duration-200',
                tab === t
                  ? 'bg-spotify-green text-black shadow-medium'
                  : 'text-text-secondary hover:text-text-primary',
              ].join(' ')}
            >
              {t === 'login' ? 'Log In' : 'Sign Up'}
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4" noValidate>
          {error && (
            <div role="alert" className="flex items-start gap-2 p-3 rounded-lg bg-negative-red/10 border border-negative-red/30 text-negative-red text-sm">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {tab === 'register' && (
            <div>
              <label htmlFor="auth-username" className="block text-xs font-bold uppercase tracking-widest text-text-secondary mb-1.5">
                Username
              </label>
              <div className="relative">
                <UserIcon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary" />
                <input
                  id="auth-username"
                  type="text"
                  autoComplete="username"
                  value={formData.username}
                  onChange={(e) => updateField('username', e.target.value)}
                  placeholder="yourname"
                  className={[
                    'w-full bg-elevated text-text-primary pl-10 pr-4 py-3 rounded-lg text-sm',
                    'outline-none transition-all duration-150',
                    'focus:ring-2 focus:ring-spotify-green/50',
                    fieldErrors.username ? 'ring-2 ring-negative-red' : 'shadow-inset-border',
                  ].join(' ')}
                />
              </div>
              {fieldErrors.username && (
                <p className="mt-1.5 text-xs text-negative-red">{fieldErrors.username}</p>
              )}
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-bold uppercase tracking-widest text-text-secondary mb-1.5">
              Email
            </label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary" />
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={formData.email}
                onChange={(e) => updateField('email', e.target.value)}
                placeholder="you@example.com"
                className={[
                  'w-full bg-elevated text-text-primary pl-10 pr-4 py-3 rounded-lg text-sm',
                  'outline-none transition-all duration-150',
                  'focus:ring-2 focus:ring-spotify-green/50',
                  fieldErrors.email ? 'ring-2 ring-negative-red' : 'shadow-inset-border',
                ].join(' ')}
              />
            </div>
            {fieldErrors.email && (
              <p className="mt-1.5 text-xs text-negative-red">{fieldErrors.email}</p>
            )}
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-xs font-bold uppercase tracking-widest text-text-secondary mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary" />
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={tab === 'register' ? 'new-password' : 'current-password'}
                value={formData.password}
                onChange={(e) => updateField('password', e.target.value)}
                placeholder="••••••••"
                className={[
                  'w-full bg-elevated text-text-primary pl-10 pr-12 py-3 rounded-lg text-sm',
                  'outline-none transition-all duration-150',
                  'focus:ring-2 focus:ring-spotify-green/50',
                  fieldErrors.password ? 'ring-2 ring-negative-red' : 'shadow-inset-border',
                ].join(' ')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary transition-colors"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {fieldErrors.password && (
              <p className="mt-1.5 text-xs text-negative-red">{fieldErrors.password}</p>
            )}
          </div>

          <PillButton
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isLoading}
            className="w-full mt-2"
          >
            {tab === 'login' ? 'Log In' : 'Create Account'}
          </PillButton>

          <p className="text-center text-xs text-text-secondary">
            {tab === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button
              type="button"
              onClick={() => switchTab(tab === 'login' ? 'register' : 'login')}
              className="text-spotify-green hover:underline font-semibold"
            >
              {tab === 'login' ? 'Sign Up' : 'Log In'}
            </button>
          </p>
        </form>
      </div>
    </div>
  );
};
