// ============================================================
// Moderation Types
// ============================================================

export type AbuseReason =
  | 'HARASSMENT'
  | 'SPAM'
  | 'INAPPROPRIATE_CONTENT'
  | 'OTHER';

export interface BlockDTO {
  blockedUserId: string;
  blockedAt: string;
}

export interface ReportDTO {
  reportedUserId: string;
  conversationId: string | null;
  reason: AbuseReason;
  description?: string;
}

// ============================================================
// History Types
// ============================================================

export type ConversationStatus = 'ACTIVE' | 'ENDED';
export type EndedReason = 'NEXT' | 'LEAVE' | 'DISCONNECT';

export interface ConversationDTO {
  conversationId: string;
  status: ConversationStatus;
  startedAt: string;
  endedAt: string | null;
  endedReason: EndedReason | null;
}

export interface MessageDTO {
  messageId: string;
  senderId: string;
  text: string;
  messageType: 'TEXT';
  createdAt: string;
}
