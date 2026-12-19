import { apiClient } from './client';
import type { BlockDTO, ReportDTO } from '@/types/moderation';

export const moderationApi = {
  blockUser: (userId: string) =>
    apiClient.post<{ message: string }>(`/users/${encodeURIComponent(userId)}/block`),

  unblockUser: (userId: string) =>
    apiClient.delete<void>(`/users/${encodeURIComponent(userId)}/block`),

  getBlocks: () =>
    apiClient.get<BlockDTO[]>('/blocks'),

  submitReport: (dto: ReportDTO) =>
    apiClient.post<{ message: string }>('/reports', dto),
};
