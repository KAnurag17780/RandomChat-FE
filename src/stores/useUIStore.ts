import { create } from 'zustand';

export type ModalId = 'auth' | 'report' | 'blocked-users' | 'partner-profile' | null;
export type DrawerId = 'profile' | 'history' | 'search' | null;
export type AuthTab = 'login' | 'register';

export interface Toast {
  id: string;
  type: 'error' | 'warning' | 'success' | 'info';
  message: string;
  duration?: number;
}

interface UIState {
  activeModal: ModalId;
  authInitialTab: AuthTab;
  activeDrawer: DrawerId;
  toasts: Toast[];
  /** If set, timestamp until which sending is throttled (rate-limit banner) */
  rateLimitedUntil: number | null;

  openModal: (modal: ModalId, authTab?: AuthTab) => void;
  closeModal: () => void;
  openDrawer: (drawer: DrawerId) => void;
  closeDrawer: () => void;
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
  triggerRateLimit: () => void;
  clearRateLimit: () => void;
}

let toastIdCounter = 0;

export const useUIStore = create<UIState>((set, get) => ({
  activeModal: null,
  authInitialTab: 'login',
  activeDrawer: null,
  toasts: [],
  rateLimitedUntil: null,

  openModal: (modal, authTab) =>
    set((state) => ({
      activeModal: modal,
      activeDrawer: null,
      authInitialTab: authTab ?? state.authInitialTab,
    })),
  closeModal: () => set({ activeModal: null }),

  openDrawer: (drawer) => set({ activeDrawer: drawer, activeModal: null }),
  closeDrawer: () => set({ activeDrawer: null }),

  addToast: (toast) => {
    const id = `toast-${++toastIdCounter}`;
    const duration = toast.duration ?? 4000;
    set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }));
    // Auto-remove
    setTimeout(() => {
      get().removeToast(id);
    }, duration);
  },

  removeToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),

  triggerRateLimit: () => {
    const until = Date.now() + 5000; // throttle for 5 seconds
    set({ rateLimitedUntil: until });
    setTimeout(() => {
      get().clearRateLimit();
    }, 5000);
  },

  clearRateLimit: () => set({ rateLimitedUntil: null }),
}));
