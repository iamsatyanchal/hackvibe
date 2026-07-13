const DEFAULT_BACKEND_URL = 'https://back-milena-api-point-871c15b3.koyeb.app';
const API_BASE = ((import.meta as any).env?.VITE_BACKEND_URL || DEFAULT_BACKEND_URL).replace(/\/$/, '');
const API_PREFIX = API_BASE ? `${API_BASE}/api` : '/api';

export const AUTH_SESSION_KEY = 'hackvibe_auth_session';

export interface AppUser {
  id: string;
  email?: string;
  user_metadata?: Record<string, any>;
}

export interface AppSession {
  access_token: string;
  refresh_token?: string;
  expires_at?: number;
  user: AppUser;
}

interface RequestOptions extends RequestInit {
  skipAuth?: boolean;
}

export const getStoredSession = (): AppSession | null => {
  try {
    const raw = localStorage.getItem(AUTH_SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const setStoredSession = (session: AppSession | null) => {
  if (!session) {
    localStorage.removeItem(AUTH_SESSION_KEY);
    return;
  }

  localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
};

const makeError = (message: string, status: number) => {
  const error = new Error(message) as Error & { status?: number };
  error.status = status;
  return error;
};

export async function apiRequest<T = any>(path: string, options: RequestOptions = {}): Promise<T> {
  const { skipAuth = false, headers, ...rest } = options;
  const session = getStoredSession();

  const resolvedHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(headers as Record<string, string> || {}),
  };

  if (!skipAuth && session?.access_token) {
    resolvedHeaders.Authorization = `Bearer ${session.access_token}`;
  }

  const response = await fetch(`${API_PREFIX}${path}`, {
    ...rest,
    headers: resolvedHeaders,
  });

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json') ? await response.json() : await response.text();

  if (!response.ok) {
    const message = typeof payload === 'string'
      ? payload
      : payload?.error || payload?.message || 'Request failed';
    throw makeError(message, response.status);
  }

  return payload as T;
}
