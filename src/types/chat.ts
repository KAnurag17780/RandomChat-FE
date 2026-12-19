// ============================================================
// Chat & WebSocket Types
// ============================================================

/** Chat status state machine (mirrors WS session lifecycle) */
export type ChatStatus = 'IDLE' | 'SEARCHING' | 'MATCHED' | 'PARTNER_LEFT';

/**
 * Partner info received in MATCHED event.
 * The backend sends userId, displayName, avatarUrl, bio, interests.
 */
export interface Partner {
  /** Partner's userId UUID — sent by backend in MATCHED event, used for block/report */
  userId?: string | null;
  /** Partner's unique account username if provided */
  username?: string | null;
  displayName: string;
  avatarUrl: string | null;
  bio: string | null;
  /** Raw interests string — JSON array OR comma-separated, e.g. ["music","gaming"] or "music,gaming" */
  interests: string | null;
}

/** Message status for optimistic UI */
export type MessageStatus = 'sending' | 'delivered' | 'failed';

/** A chat message in the UI */
export interface ChatMessage {
  /** Client-generated UUID (used as idempotency key with backend) */
  id: string;
  /** 'me' for outgoing messages, 'partner' for incoming */
  sender: 'me' | 'partner';
  text: string;
  timestamp: string;
  status: MessageStatus;
}

// ============================================================
// WebSocket Client Actions (Frontend -> Backend)
// ============================================================

export interface FindMatchAction {
  action: 'FIND_MATCH';
}

export interface SendMessageAction {
  action: 'SEND';
  messageId: string;
  text: string;
}

export interface TypingAction {
  action: 'TYPING';
  isTyping: boolean;
}

export interface NextAction {
  action: 'NEXT';
}

export interface LeaveAction {
  action: 'LEAVE';
}

export interface PingAction {
  action: 'PING';
}

export type WSClientAction =
  | FindMatchAction
  | SendMessageAction
  | TypingAction
  | NextAction
  | LeaveAction
  | PingAction;

// ============================================================
// WebSocket Server Events (Backend -> Frontend)
// ============================================================

export interface SearchingEvent {
  type: 'SEARCHING';
}

export interface MatchedEvent {
  type: 'MATCHED';
  pairId: string;
  conversationId: string;
  partner: Partner;
}

export interface IncomingMessageEvent {
  type: 'MESSAGE';
  messageId: string;
  text: string;
  timestamp: string;
}

export interface MessageAckEvent {
  type: 'MESSAGE_ACK';
  messageId: string;
  clientMessageId: string;
}

export interface TypingEvent {
  type: 'TYPING';
  isTyping: boolean;
}

export type PartnerLeftReason = 'NEXT' | 'LEAVE' | 'DISCONNECT';

export interface PartnerLeftEvent {
  type: 'PARTNER_LEFT';
  reason: PartnerLeftReason;
}

export interface PongEvent {
  type: 'PONG';
}

export interface ErrorEvent {
  type: 'ERROR';
  message: string;
}

export type WSServerEvent =
  | SearchingEvent
  | MatchedEvent
  | IncomingMessageEvent
  | MessageAckEvent
  | TypingEvent
  | PartnerLeftEvent
  | PongEvent
  | ErrorEvent;
