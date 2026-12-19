import type { ApiError } from '@/types/auth';

const BASE_URL = '/api';

export class ApiException extends Error {
  public readonly status: number;
  public readonly apiError: ApiError | null;

  constructor(status: number, message: string, apiError: ApiError | null = null) {
    super(message);
    this.name = 'ApiException';
    this.status = status;
    this.apiError = apiError;
  }
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  const url = `${BASE_URL}${path}`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  const response = await fetch(url, {
    method,
    headers,
    credentials: 'include',
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  // Try to parse JSON for both success and error cases
  let json: unknown;
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    try {
      json = await response.json();
    } catch {
      json = undefined;
    }
  }

  if (!response.ok) {
    const apiError = json as ApiError | undefined;
    const message =
      apiError?.message ?? `HTTP Error ${response.status}: ${response.statusText}`;
    throw new ApiException(response.status, message, apiError ?? null);
  }

  return json as T;
}

export const apiClient = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body),
  delete: <T>(path: string, body?: unknown) => request<T>('DELETE', path, body),
};
