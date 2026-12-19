import { apiClient } from './client';
import type { User, LoginDTO, RegisterDTO, DeleteAccountDTO } from '@/types/auth';

export const authApi = {
  register: (dto: RegisterDTO) =>
    apiClient.post<User>('/auth/register', dto),

  login: (dto: LoginDTO) =>
    apiClient.post<User>('/auth/login', dto),

  logout: () =>
    apiClient.post<{ message: string }>('/auth/logout'),

  me: () =>
    apiClient.get<User>('/auth/me'),

  deleteAccount: (dto: DeleteAccountDTO) =>
    apiClient.delete<{ message: string }>('/auth/me', dto),
};
