// src/contexts/AuthContext.tsx
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

type Profile = { id: string; email?: string | null; full_name?: string | null; created_at?: string };

type AuthContextType = {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const withTimeout = <T,>(p: Promise<T>, ms = 6000): Promise<T> =>
  new Promise((resolve, reject) => {
    const id = setTimeout(() => reject(new Error('timeout')), ms);
    p.then((v) => {
      clearTimeout(id);
      resolve(v);
    }).catch((e) => {
      clearTimeout(id);
      reject(e);
    });
  });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (uid: string) => {
    try {
      const { data, error } = await supabase.from('profiles').select('*').eq('id', uid).single();
      if (error) {
        console.warn('fetchProfile error', error);
        setProfile(null);
      } else {
        setProfile(data as Profile);
      }
    } catch (e) {
      console.error('fetchProfile unexpected', e);
      setProfile(null);
    }
  };

  useEffect(() => {
    let mounted = true;

    const bootstrap = async () => {
      try {
        console.log('[Auth] bootstrap: getSession (with timeout)');
        const res = await withTimeout(supabase.auth.getSession(), 7000);
        // res shape: { data: { session: Session | null } }
        const sessionUser = (res as any)?.data?.session?.user ?? null;
        if (mounted) {
          setUser(sessionUser);
          console.log('[Auth] sessionUser:', sessionUser?.id ?? null);
        }
        if (sessionUser && mounted) {
          await fetchProfile(sessionUser.id);
        }
      } catch (err: any) {
        // Could be timeout, invalid token, network, etc.
        console.warn('[Auth] bootstrap error:', err?.message ?? err);
        // clear broken session tokens to avoid future auto-refresh failures
        try {
          localStorage.removeItem('supabase.auth.token');
          // also clear other storages if you want:
          // localStorage.clear();
        } catch (e) {
          console.warn('[Auth] localStorage clear failed', e);
        }
      } finally {
        if (mounted) {
          setLoading(false);
          console.log('[Auth] bootstrap finished, loading=false');
        }
      }
    };

    bootstrap();

    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
      try {
        const currentUser = session?.user ?? null;
        setUser(currentUser);
        if (currentUser) {
          await fetchProfile(currentUser.id);
        } else {
          setProfile(null);
        }
        console.log('[Auth] onAuthStateChange event, user=', currentUser?.id ?? null);
      } catch (e) {
        console.error('[Auth] onAuthStateChange handler error', e);
      }
    });

    return () => {
      mounted = false;
      if (sub?.subscription) {
        try {
          sub.subscription.unsubscribe();
        } catch (e) {
          // older versions may have slightly different shape; ignore if fails
          console.warn('[Auth] unsubscribe failed', e);
        }
      }
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) throw error;
    if (data?.user) {
      await supabase.from('profiles').upsert({ id: data.user.id, email: data.user.email, full_name: fullName });
    }
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
