// ============================================================
// Auth Types
// ============================================================

export interface User {
  userId: string;
  email: string;
  username: string;
  displayName: string;
  createdAt: string;
  accessToken?: string;
}

export interface DeleteAccountDTO {
  password: string;
}

export interface RegisterDTO {
  email: string;
  password: string;
  username: string;
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface ApiError {
  status: number;
  error: string;
  message: string;
  path: string;
  timestamp: string;
}
