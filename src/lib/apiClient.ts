// Runtime config takes priority so the zip can be configured without rebuilding.
// window.__BEACON_API__ is set by /config.js (edit that file after unzipping).
declare global { interface Window { __BEACON_API__?: string } }
const BASE =
  (typeof window !== 'undefined' && window.__BEACON_API__) ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  '/api';

// Strip trailing slash so paths like /auth/me don't become //auth/me
const API_BASE = BASE.replace(/\/$/, '');

const TOKEN_KEY = 'bt_auth_token';

export function saveToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  // Allow cold-started database connections time to establish without making
  // the user repeat an otherwise valid admin action.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 60_000);

  const token = getToken();
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers['Authorization'] = `Bearer ${token}`;

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method,
      credentials: 'include',
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const data: unknown = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = (data as { error?: string })?.error || `Request failed (${res.status})`;
      throw new Error(msg);
    }
    return data as T;
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error('Server is taking too long to respond. Please try again.');
    }
    if (err instanceof TypeError && /fetch|network/i.test(err.message)) {
      throw new Error('The banking API is unavailable. Start the project with npm run dev.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  patch: <T>(path: string, body?: unknown) => request<T>('PATCH', path, body),
  delete: <T>(path: string) => request<T>('DELETE', path),
};
