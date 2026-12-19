import { create } from 'zustand';
import type { ChatMessage, ChatStatus, Partner, PartnerLeftReason } from '@/types/chat';

/** localStorage key for persisting conversationId → partner displayName */
const PARTNER_NAMES_KEY = 'rcp_partner_names';

function loadPartnerNames(): Record<string, string> {
  try {
    const raw = localStorage.getItem(PARTNER_NAMES_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

function savePartnerNames(map: Record<string, string>) {
  try {
    localStorage.setItem(PARTNER_NAMES_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

interface ChatState {
  status: ChatStatus;
  pairId: string | null;
  conversationId: string | null;
  partner: Partner | null;
  /** Partner's userId - revealed only when they send first message (from senderId in MESSAGE) */
  partnerUserId: string | null;
  messages: ChatMessage[];
  isPartnerTyping: boolean;
  partnerLeftReason: PartnerLeftReason | null;
  /** Timestamp of last received typing event (for auto-expiry) */
  lastTypingAt: number | null;
  /** Persisted map of conversationId → partner displayName for history display */
  conversationPartnerNames: Record<string, string>;

  // Actions called by useWebSocketChat hook
  setSearching: () => void;
  setMatched: (pairId: string, conversationId: string, partner: Partner) => void;
  addIncomingMessage: (id: string, text: string, timestamp: string, senderId?: string) => void;
  addOutgoingMessage: (id: string, text: string) => void;
  acknowledgeMessage: (clientMessageId: string) => void;
  failMessage: (id: string) => void;
  setPartnerTyping: (isTyping: boolean) => void;
  setPartnerLeft: (reason: PartnerLeftReason) => void;
  setPartnerUserId: (userId: string) => void;
  resetChat: () => void;
}

const initialState: Omit<
  ChatState,
  | 'setSearching'
  | 'setMatched'
  | 'addIncomingMessage'
  | 'addOutgoingMessage'
  | 'acknowledgeMessage'
  | 'failMessage'
  | 'setPartnerTyping'
  | 'setPartnerLeft'
  | 'setPartnerUserId'
  | 'resetChat'
> = {
  status: 'IDLE',
  pairId: null,
  conversationId: null,
  partner: null,
  partnerUserId: null,
  messages: [],
  isPartnerTyping: false,
  partnerLeftReason: null,
  lastTypingAt: null,
  conversationPartnerNames: loadPartnerNames(),
};

export const useChatStore = create<ChatState>((set, get) => ({
  ...initialState,

  setSearching: () =>
    set({ status: 'SEARCHING', pairId: null, conversationId: null, partner: null, partnerUserId: null, messages: [], isPartnerTyping: false, partnerLeftReason: null }),

  setMatched: (pairId, conversationId, partner) => {
    // Persist partner displayName keyed by conversationId for history
    const updated = { ...get().conversationPartnerNames, [conversationId]: partner.displayName };
    savePartnerNames(updated);
    set({
      status: 'MATCHED',
      pairId,
      conversationId,
      partner,
      partnerUserId: null,
      messages: [],
      isPartnerTyping: false,
      partnerLeftReason: null,
      conversationPartnerNames: updated,
    });
  },

  addIncomingMessage: (id, text, timestamp, _senderId) => {
    const msg: ChatMessage = {
      id,
      sender: 'partner',
      text,
      timestamp,
      status: 'delivered',
    };
    // Dedup by id
    const existing = get().messages.find((m) => m.id === id);
    if (existing) return;
    set((state) => ({ messages: [...state.messages, msg] }));
  },

  addOutgoingMessage: (id, text) => {
    const msg: ChatMessage = {
      id,
      sender: 'me',
      text,
      timestamp: new Date().toISOString(),
      status: 'sending',
    };
    set((state) => ({ messages: [...state.messages, msg] }));
  },

  acknowledgeMessage: (clientMessageId) =>
    set((state) => ({
      messages: state.messages.map((m) =>
        m.id === clientMessageId ? { ...m, status: 'delivered' } : m,
      ),
    })),

  failMessage: (id) =>
    set((state) => ({
      messages: state.messages.map((m) =>
        m.id === id ? { ...m, status: 'failed' } : m,
      ),
    })),

  setPartnerTyping: (isTyping) =>
    set({ isPartnerTyping: isTyping, lastTypingAt: isTyping ? Date.now() : null }),

  setPartnerLeft: (reason) =>
    set({ status: 'PARTNER_LEFT', partnerLeftReason: reason, isPartnerTyping: false }),

  setPartnerUserId: (userId) =>
    set({ partnerUserId: userId }),

  resetChat: () => set({ ...initialState, conversationPartnerNames: get().conversationPartnerNames }),
}));
