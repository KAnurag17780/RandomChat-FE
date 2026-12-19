import { apiClient } from './client';
import type { UserProfileDTO, UpdateProfileDTO } from '@/types/profile';

export const profileApi = {
  getMyProfile: () =>
    apiClient.get<UserProfileDTO>('/profile/me'),

  updateMyProfile: (dto: UpdateProfileDTO) =>
    apiClient.put<UserProfileDTO>('/profile/me', dto),

  getPublicProfile: (username: string) =>
    apiClient.get<UserProfileDTO>(`/profiles/${encodeURIComponent(username)}`),
};
