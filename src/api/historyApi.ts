import { apiClient } from './client';
import type { ConversationDTO, MessageDTO } from '@/types/moderation';

export const historyApi = {
  getConversations: () =>
    apiClient.get<ConversationDTO[]>('/conversations'),

  getConversation: (conversationId: string) =>
    apiClient.get<ConversationDTO>(`/conversations/${encodeURIComponent(conversationId)}`),

  getConversationMessages: (
    conversationId: string,
    page = 0,
    limit = 50,
  ) =>
    apiClient.get<MessageDTO[]>(
      `/conversations/${encodeURIComponent(conversationId)}/messages?page=${page}&limit=${limit}`,
    ),
};
