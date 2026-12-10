import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, saveToken, clearToken } from '@/lib/apiClient';
import type { SessionUser } from '@/types';

interface AuthContextValue {
  user: SessionUser | null;
  loading: boolean;
  signIn: (identifier: string, password: string) => Promise<{ error: string | null; role?: 'customer' | 'admin' }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  async function fetchMe(): Promise<SessionUser | null> {
    try {
      const data = await api.get<SessionUser>('/auth/me');
      return data;
    } catch {
      return null;
    }
  }

  useEffect(() => {
    let mounted = true;

    // Safety net: if the API doesn't respond within 10s (e.g. Replit cold-start
    // or cross-origin CORS issue), stop showing the loading screen so the user
    // can at least see and use the login form.
    const giveUpAfter = new Promise<null>((resolve) => setTimeout(() => resolve(null), 10_000));

    Promise.race([fetchMe(), giveUpAfter]).then((u) => {
      if (mounted) {
        setUser(u);
        setLoading(false);
      }
    });

    return () => { mounted = false; };
  }, []);

  const signIn = async (identifier: string, password: string): Promise<{ error: string | null; role?: 'customer' | 'admin' }> => {
    try {
      const data = await api.post<{ user: SessionUser; token?: string }>('/auth/login', { identifier, password });
      if (data.token) saveToken(data.token);
      setUser(data.user);
      return { error: null, role: data.user.role };
    } catch (err) {
      return { error: (err as Error).message };
    }
  };

  const signOut = async () => {
    clearToken();
    await api.post('/auth/logout').catch(() => {});
    setUser(null);
  };

  const refreshProfile = async () => {
    const u = await fetchMe();
    if (u) setUser(u);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
