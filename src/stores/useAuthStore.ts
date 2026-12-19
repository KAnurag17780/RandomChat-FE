import { create } from 'zustand';
import { authApi } from '@/api/authApi';
import { useChatStore } from '@/stores/useChatStore';
import { useProfileStore } from '@/stores/useProfileStore';
import type { User, LoginDTO, RegisterDTO } from '@/types/auth';
import { ApiException } from '@/api/client';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  /** True only during the initial boot session check (GET /api/auth/me) */
  isCheckingAuth: boolean;
  /** True while login or registration form submission is in flight */
  isLoading: boolean;
  error: string | null;

  checkAuth: () => Promise<void>;
  login: (dto: LoginDTO) => Promise<void>;
  /** Registers user then auto-logs in with same credentials */
  register: (dto: RegisterDTO) => Promise<void>;
  logout: () => Promise<void>;
  deleteAccount: (password: string) => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isCheckingAuth: true,
  isLoading: false,
  error: null,

  checkAuth: async () => {
    set({ isCheckingAuth: true });
    try {
      const user = await authApi.me();
      set({ user, isAuthenticated: true, isCheckingAuth: false });
    } catch {
      set({ user: null, isAuthenticated: false, isCheckingAuth: false });
    }
  },

  login: async (dto) => {
    set({ isLoading: true, error: null });
    try {
      const user = await authApi.login(dto);
      set({ user, isAuthenticated: true, isLoading: false, error: null });
    } catch (err) {
      const message =
        err instanceof ApiException
          ? err.message
          : 'Login failed. Please try again.';
      set({ isLoading: false, error: message });
      throw err;
    }
  },

  register: async (dto) => {
    set({ isLoading: true, error: null });
    try {
      // Registration does NOT set the session cookie — auto-login after
      await authApi.register(dto);
      const user = await authApi.login({ email: dto.email, password: dto.password });
      set({ user, isAuthenticated: true, isLoading: false, error: null });
    } catch (err) {
      const message =
        err instanceof ApiException
          ? err.message
          : 'Registration failed. Please try again.';
      set({ isLoading: false, error: message });
      throw err;
    }
  },

  logout: async () => {
    try {
      await authApi.logout();
    } catch {
      // Best-effort logout
    } finally {
      useChatStore.getState().resetChat();
      useProfileStore.getState().resetProfile();
      set({ user: null, isAuthenticated: false, error: null });
    }
  },

  deleteAccount: async (password) => {
    await authApi.deleteAccount({ password });
    useChatStore.getState().resetChat();
    useProfileStore.getState().resetProfile();
    set({ user: null, isAuthenticated: false, error: null });
  },

  clearError: () => set({ error: null }),
}));
