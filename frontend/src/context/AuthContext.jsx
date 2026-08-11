import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../config/supabaseClient';

const AuthContext = createContext();

export const logout = async () => {
  try {
    console.warn('[AuthContext] Initiating clean logout and session revocation...');
    await supabase.auth.signOut();
  } catch (err) {
    console.warn('[AuthContext] SignOut notice:', err?.message || err);
  } finally {
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch (_) {}
    window.location.href = '/login';
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  // Background token refresh handler
  const refreshSession = useCallback(async () => {
    try {
      console.warn('[AuthContext] Attempting background token rotation...');
      const { data, error } = await supabase.auth.refreshSession();
      if (error || !data?.session) {
        console.warn('[AuthContext] Background token refresh failed (refresh token expired or revoked). Forcing logout...');
        await logout();
        return null;
      }
      setSession(data.session);
      setUser(data.session.user);
      setIsAuthenticated(true);
      return data.session;
    } catch (err) {
      console.warn('[AuthContext] Background refresh exception:', err);
      await logout();
      return null;
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    // Check initial session
    supabase.auth.getSession().then(({ data: { session: initialSession }, error }) => {
      if (!isMounted) return;
      if (error || !initialSession) {
        setUser(null);
        setSession(null);
        setIsAuthenticated(false);
      } else {
        const userRole = initialSession.user.email === 'amankumarmishra341@gmail.com' ? 'super_admin' : 'user';
        setUser({ ...initialSession.user, role: userRole });
        setSession(initialSession);
        setIsAuthenticated(true);
      }
      setLoading(false);
    }).catch(() => {
      if (isMounted) setLoading(false);
    });

    // Real-time Auth State Listener for background token rotation
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, currentSession) => {
      if (!isMounted) return;

      if (event === 'TOKEN_REFRESHED') {
        console.warn('[AuthContext] Background access token rotated successfully by Supabase.');
      }

      if (currentSession?.user) {
        const userRole = currentSession.user.email === 'amankumarmishra341@gmail.com' ? 'super_admin' : 'user';
        setUser({ ...currentSession.user, role: userRole });
        setSession(currentSession);
        setIsAuthenticated(true);
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setSession(null);
        setIsAuthenticated(false);
      }
      setLoading(false);
    });

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isAuthenticated,
        loading,
        logout,
        refreshSession
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
