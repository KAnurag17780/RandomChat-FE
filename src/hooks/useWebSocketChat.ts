import { useEffect, useRef, useCallback } from 'react';
import { useChatStore } from '@/stores/useChatStore';
import { useUIStore } from '@/stores/useUIStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { historyApi } from '@/api/historyApi';
import type { WSClientAction, WSServerEvent } from '@/types/chat';

const PING_INTERVAL_MS = 25_000;
const TYPING_EXPIRY_MS = 3_500;
const RECONNECT_DELAYS = [1000, 2000, 4000, 8000];
const MAX_TEXT_LENGTH = 2000;

function getWsUrl(): string {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${window.location.host}/ws/chat`;
}

export function useWebSocketChat() {
  const wsRef = useRef<WebSocket | null>(null);
  const pingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const typingExpiryRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reconnectAttemptRef = useRef(0);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intentionalCloseRef = useRef(false);
  const lastTypingSentRef = useRef<number>(0);
  const isConnectedRef = useRef(false);

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const send = useCallback((action: WSClientAction) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(action));
    }
  }, []);

  const clearPing = useCallback(() => {
    if (pingIntervalRef.current) {
      clearInterval(pingIntervalRef.current);
      pingIntervalRef.current = null;
    }
  }, []);

  const startPing = useCallback(() => {
    clearPing();
    pingIntervalRef.current = setInterval(() => {
      send({ action: 'PING' });
    }, PING_INTERVAL_MS);
  }, [clearPing, send]);

  const clearTypingExpiry = useCallback(() => {
    if (typingExpiryRef.current) {
      clearTimeout(typingExpiryRef.current);
      typingExpiryRef.current = null;
    }
  }, []);

  const handleMessage = useCallback(
    (event: MessageEvent) => {
      let serverEvent: WSServerEvent;
      try {
        serverEvent = JSON.parse(event.data as string) as WSServerEvent;
      } catch {
        console.error('[WS] Failed to parse server message', event.data);
        return;
      }

      const chat = useChatStore.getState();
      const ui = useUIStore.getState();

      switch (serverEvent.type) {
        case 'SEARCHING':
          chat.setSearching();
          break;

        case 'MATCHED': {
          const { pairId, conversationId, partner } = serverEvent;
          const currentUser = useAuthStore.getState().user;

          // Guard: compare by userId (UUID) — the backend includes it in PartnerInfo.
          // Falls back to displayName/username comparison if userId is missing.
          const partnerUserId = (partner as { userId?: string | null }).userId ?? null;
          const partnerUsername = (partner as { username?: string | null }).username ?? null;
          const isSelf = currentUser && (
            (partnerUserId && partnerUserId === currentUser.userId) ||
            (!partnerUserId && (
              partner.displayName === currentUser.displayName ||
              partner.displayName === currentUser.username
            ))
          );

          chat.setMatched(pairId, conversationId, {
            userId: isSelf ? null : partnerUserId,
            username: isSelf ? null : partnerUsername,
            displayName: isSelf ? 'Stranger' : (partner.displayName || 'Stranger'),
            avatarUrl: isSelf ? null : (partner.avatarUrl ?? null),
            bio: isSelf ? null : ((partner as { bio?: string | null }).bio ?? null),
            interests: isSelf ? null : ((partner as { interests?: string | null }).interests ?? null),
          });

          // Immediately set partnerUserId from MATCHED event — no need to wait for first message
          if (!isSelf && partnerUserId) {
            chat.setPartnerUserId(partnerUserId);
          }
          break;
        }

        case 'MESSAGE': {
          chat.addIncomingMessage(
            serverEvent.messageId,
            serverEvent.text,
            serverEvent.timestamp,
          );
          // Auto-clear typing on message received
          chat.setPartnerTyping(false);
          clearTypingExpiry();

          // Resolve partner's userId from conversation history (only once)
          if (!chat.partnerUserId) {
            const { conversationId } = useChatStore.getState();
            const currentUserId = useAuthStore.getState().user?.userId;
            if (conversationId && currentUserId) {
              historyApi.getConversationMessages(conversationId, 0, 10).then((msgs) => {
                const partnerMsg = msgs.find((m) => m.senderId !== currentUserId);
                if (partnerMsg) {
                  useChatStore.getState().setPartnerUserId(partnerMsg.senderId);
                }
              }).catch(() => {
                // Silently ignore — block button will stay greyed out
              });
            }
          }
          break;
        }

        case 'MESSAGE_ACK':
          chat.acknowledgeMessage(serverEvent.clientMessageId);
          break;

        case 'TYPING':
          chat.setPartnerTyping(serverEvent.isTyping);
          if (serverEvent.isTyping) {
            // Auto-expire typing indicator after 3.5s
            clearTypingExpiry();
            typingExpiryRef.current = setTimeout(() => {
              useChatStore.getState().setPartnerTyping(false);
            }, TYPING_EXPIRY_MS);
          } else {
            clearTypingExpiry();
          }
          break;

        case 'PARTNER_LEFT':
          chat.setPartnerLeft(serverEvent.reason);
          clearTypingExpiry();
          break;

        case 'PONG':
          // Heartbeat acknowledged
          break;

        case 'ERROR':
          if (serverEvent.message.toLowerCase().includes('rate limit')) {
            ui.triggerRateLimit();
            ui.addToast({
              type: 'warning',
              message: 'You are typing too fast. Please wait a moment.',
              duration: 5000,
            });
          } else if (serverEvent.message.toLowerCase().includes('not currently in a chat')) {
            // Silently handle - WS state mismatch
          } else {
            ui.addToast({ type: 'error', message: serverEvent.message, duration: 4000 });
          }
          break;
      }
    },
    [clearTypingExpiry],
  );

  const connect = useCallback(() => {
    const isAuthed = useAuthStore.getState().isAuthenticated;
    if (!isAuthed) return;
    if (
      wsRef.current &&
      (wsRef.current.readyState === WebSocket.OPEN ||
        wsRef.current.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }

    const ws = new WebSocket(getWsUrl());
    wsRef.current = ws;

    ws.onopen = () => {
      isConnectedRef.current = true;
      reconnectAttemptRef.current = 0;
      startPing();
    };

    ws.onmessage = handleMessage;

    ws.onclose = (event) => {
      isConnectedRef.current = false;
      clearPing();

      // If session rejected (policy violation), force logout
      if (event.code === 1008 || event.code === 4403) {
        useAuthStore.getState().logout();
        return;
      }

      // Don't reconnect if intentional
      if (intentionalCloseRef.current) return;

      // Exponential backoff reconnect
      const delay =
        RECONNECT_DELAYS[
          Math.min(reconnectAttemptRef.current, RECONNECT_DELAYS.length - 1)
        ];
      reconnectAttemptRef.current++;
      reconnectTimeoutRef.current = setTimeout(() => {
        connect();
      }, delay);
    };

    ws.onerror = () => {
      ws.close();
    };
  }, [startPing, handleMessage, clearPing]);

  const disconnect = useCallback(() => {
    intentionalCloseRef.current = true;
    clearPing();
    clearTypingExpiry();
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    if (
      wsRef.current &&
      (wsRef.current.readyState === WebSocket.OPEN ||
        wsRef.current.readyState === WebSocket.CONNECTING)
    ) {
      wsRef.current.close();
    }
    wsRef.current = null;
  }, [clearPing, clearTypingExpiry]);

  // Connect/disconnect based on auth state
  useEffect(() => {
    if (isAuthenticated) {
      intentionalCloseRef.current = false;
      connect();
    } else {
      disconnect();
    }
    return () => {
      disconnect();
    };
  }, [isAuthenticated, connect, disconnect]);

  // ---- Public API exposed to components ----

  const findMatch = useCallback(() => {
    send({ action: 'FIND_MATCH' });
  }, [send]);

  const sendMessage = useCallback(
    (text: string): string | null => {
      const trimmed = text.trim();
      if (!trimmed || trimmed.length > MAX_TEXT_LENGTH) return null;
      const messageId = crypto.randomUUID();
      useChatStore.getState().addOutgoingMessage(messageId, trimmed);
      send({ action: 'SEND', messageId, text: trimmed });
      // Schedule fail if no ACK within 10s
      setTimeout(() => {
        const current = useChatStore.getState().messages.find((m) => m.id === messageId);
        if (current?.status === 'sending') {
          useChatStore.getState().failMessage(messageId);
        }
      }, 10_000);
      return messageId;
    },
    [send],
  );

  const sendTyping = useCallback(
    (isTyping: boolean) => {
      const now = Date.now();
      // Throttle typing events to max once per 2 seconds
      if (isTyping && now - lastTypingSentRef.current < 2000) return;
      lastTypingSentRef.current = now;
      send({ action: 'TYPING', isTyping });
    },
    [send],
  );

  const skipPartner = useCallback(() => {
    send({ action: 'NEXT' });
  }, [send]);

  const leaveChat = useCallback(() => {
    send({ action: 'LEAVE' });
    useChatStore.getState().resetChat();
  }, [send]);

  const cancelSearch = useCallback(() => {
    send({ action: 'LEAVE' });
    useChatStore.getState().resetChat();
  }, [send]);

  return {
    findMatch,
    sendMessage,
    sendTyping,
    skipPartner,
    leaveChat,
    cancelSearch,
    isConnected: isConnectedRef.current,
  };
}
