import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type AuthUser = {
  id: number;
  email: string;
  name: string | null;
  authProvider: string;
  avatarDataUrl: string | null;
  preferences: Record<string, unknown>;
  isAdmin: boolean;
};

type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  refresh: () => Promise<void>;
  loginEmail: (email: string, password: string) => Promise<void>;
  registerEmail: (email: string, password: string, name?: string, kvkkAccepted?: boolean) => Promise<void>;
  loginGoogle: (idToken: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (patch: { name?: string; avatarDataUrl?: string | null; preferences?: Record<string, unknown> }) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function jsonFetch(url: string, init?: RequestInit): Promise<unknown> {
  const response = await fetch(url, { ...init, credentials: 'include' });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error((data as { error?: string }).error || 'İşlem başarısız.');
  return data;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  async function refresh() {
    try {
      const data = await jsonFetch('/api/auth/me') as { user: AuthUser | null };
      setUser(data.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void refresh(); }, []);

  const value: AuthContextValue = {
    user,
    loading,
    refresh,
    async loginEmail(email, password) {
      const data = await jsonFetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      }) as { user: AuthUser };
      setUser(data.user);
    },
    async registerEmail(email, password, name, kvkkAccepted) {
      const data = await jsonFetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name, kvkkAccepted: kvkkAccepted === true ? true : undefined }),
      }) as { user: AuthUser };
      setUser(data.user);
    },
    async loginGoogle(idToken) {
      const data = await jsonFetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }) as { user: AuthUser };
      setUser(data.user);
    },
    async logout() {
      await jsonFetch('/api/auth/logout', { method: 'POST' });
      setUser(null);
    },
    async updateProfile(patch) {
      const data = await jsonFetch('/api/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      }) as { user: Omit<AuthUser, 'isAdmin' | 'authProvider'> };
      setUser(current => current ? { ...current, ...data.user } : current);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
