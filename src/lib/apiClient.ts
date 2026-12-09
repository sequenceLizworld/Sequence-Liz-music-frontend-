import { env } from '../config/env';
import { supabase } from './supabase';

export class ApiRequestError extends Error {
  constructor(
    public code: string,
    message: string,
    public status?: number
  ) {
    super(message);
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { requireAuth?: boolean } = {}
): Promise<T> {
  const { requireAuth = false, headers, ...rest } = options;
  const requestHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(headers as Record<string, string>),
  };

  if (requireAuth) {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (!token) {
      throw new ApiRequestError('UNAUTHORIZED', 'You must be signed in to perform this action.', 401);
    }
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${env.apiBaseUrl}${path}`, {
      ...rest,
      headers: requestHeaders,
    });
  } catch {
    throw new ApiRequestError(
      'NETWORK_ERROR',
      'Unable to reach SEQUENCE LIZ MUSIC backend server. Verify backend availability and CORS settings.'
    );
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok || !payload?.success) {
    throw new ApiRequestError(
      payload?.error?.code || 'REQUEST_FAILED',
      payload?.error?.message || `Request failed with status ${response.status}`,
      response.status
    );
  }

  return payload.data as T;
}
