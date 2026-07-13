
import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest, AppSession, AppUser, getStoredSession, setStoredSession } from '@/lib/api';

interface AuthContextType {
  user: AppUser | null;
  session: AppSession | null;
  loading: boolean;
  signUp: (email: string, password: string, name: string) => Promise<{ error?: any }>;
  signIn: (email: string, password: string) => Promise<{ error?: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [session, setSession] = useState<AppSession | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeSession = async () => {
      const existingSession = getStoredSession();
      if (!existingSession?.access_token) {
        setLoading(false);
        return;
      }

      try {
        const data = await apiRequest<{ user: AppUser }>('/auth/session');
        const hydratedSession = { ...existingSession, user: data.user };
        setStoredSession(hydratedSession);
        setSession(hydratedSession);
        setUser(data.user);
      } catch {
        setStoredSession(null);
        setSession(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initializeSession();
  }, []);

  const signUp = async (email: string, password: string, name: string) => {
    try {
      const redirectUrl = `${window.location.origin}/`;

      const data = await apiRequest<{ session?: AppSession }>('/auth/sign-up', {
        method: 'POST',
        skipAuth: true,
        body: JSON.stringify({
          email,
          password,
          name,
          redirectUrl,
        }),
      });

      if (data?.session?.access_token) {
        setStoredSession(data.session);
        setSession(data.session);
        setUser(data.session.user || null);
      }

      return { error: undefined };
    } catch (error) {
      return { error };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const data = await apiRequest<{ session: AppSession }>('/auth/sign-in', {
        method: 'POST',
        skipAuth: true,
        body: JSON.stringify({
          email,
          password,
        }),
      });

      if (!data?.session?.access_token) {
        return { error: { message: 'Invalid session response' } };
      }

      setStoredSession(data.session);
      setSession(data.session);
      setUser(data.session.user || null);

      return { error: undefined };
    } catch (error) {
      return { error };
    }
  };

  const signOut = async () => {
    try {
      await apiRequest('/auth/sign-out', {
        method: 'POST',
      });
    } catch {
      // no-op: local session still needs to be cleared
    } finally {
      setStoredSession(null);
      setSession(null);
      setUser(null);
    }
  };

  const value = {
    user,
    session,
    loading,
    signUp,
    signIn,
    signOut,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
