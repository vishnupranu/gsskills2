// src/contexts/AuthContext.tsx
// Authentication session backed by the Encore.ts auth API.
// Token is persisted in localStorage (skillora.session.v1) and restored on mount.
// When VITE_API_BASE_URL is not configured, sign-in/sign-up throw a clear ApiError.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { signUp, signIn, signOut, isConfigured, type SigninParams, type SignupParams } from '../lib/api';
import type { Session } from '../types';

interface AuthContextValue {
  session: Session | null;
  loading: boolean;
  configured: boolean;
  signUp: (params: SignupParams) => Promise<void>;
  signIn: (params: SigninParams) => Promise<void>;
  signOut: () => Promise<void>;
}

const STORAGE_KEY = 'skillora.session.v1';

function loadSession(): Session | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(() => loadSession());
  const [loading, setLoading] = useState(true);
  const [configured] = useState(() => isConfigured());

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        if (session?.token) {
          // no-op here: the profile/orgs are loaded by OrgContext once an org is selected
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [session?.token]);

  const persist = useCallback(
    (s: Session | null) => {
      setSession(s);
      if (s) localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
      else localStorage.removeItem(STORAGE_KEY);
    },
    [],
  );

  const doSignUp = useCallback(
    async (params: SignupParams) => {
      const res = await signUp(params);
      persist({ token: res.token, userId: res.userId, email: res.email, expiresAt: res.expiresAt });
    },
    [persist],
  );

  const doSignIn = useCallback(
    async (params: SigninParams) => {
      const res = await signIn(params);
      persist({ token: res.token, userId: res.userId, email: res.email, expiresAt: res.expiresAt });
    },
    [persist],
  );

  const doSignOut = useCallback(async () => {
    if (session?.token) {
      try {
        await signOut(session.token);
      } catch {
        // best effort: clear local state even if the backend is unreachable
      }
    }
    persist(null);
  }, [session?.token, persist]);

  const value = useMemo<AuthContextValue>(
    () => ({ session, loading, configured, signUp: doSignUp, signIn: doSignIn, signOut: doSignOut }),
    [session, loading, configured, doSignUp, doSignIn, doSignOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
