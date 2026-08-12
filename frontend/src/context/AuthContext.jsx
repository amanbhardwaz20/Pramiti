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
      localStorage.removeItem('pramiti_active_user_id');
      localStorage.removeItem('pramiti_token_limit');
      localStorage.removeItem('pramiti_custom_system_prompt');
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

    // Fast active server user validation function
    const validateServerSession = async () => {
      if (!isMounted) return;
      try {
        const { data: { session: currentSession } } = await supabase.auth.getSession();
        if (!currentSession) {
          if (isAuthenticated) await logout();
          return;
        }

        const { data: { user: verifiedUser }, error } = await supabase.auth.getUser();
        if (error || !verifiedUser) {
          console.warn('[AuthContext] Deleted/revoked user account detected during active session check. Evicting immediately...');
          await logout();
        }
      } catch (err) {
        console.warn('[AuthContext] Session validation check notice:', err);
      }
    };

    const resolveUserRole = async (authUser) => {
      if (!authUser) return 'user';
      if (authUser.email === 'amankumarmishra341@gmail.com') return 'super_admin';
      
      const metaRole = authUser.user_metadata?.role || authUser.app_metadata?.role;
      if (metaRole) return metaRole;

      try {
        const { data: prof } = await supabase.from('profiles').select('role').eq('id', authUser.id).single();
        if (prof?.role) return prof.role;
      } catch (_) {}
      return 'user';
    };

    // Check initial session
    supabase.auth.getSession().then(async ({ data: { session: initialSession }, error }) => {
      if (!isMounted) return;
      if (error || !initialSession) {
        setUser(null);
        setSession(null);
        setIsAuthenticated(false);
      } else {
        const userRole = await resolveUserRole(initialSession.user);
        setUser({ ...initialSession.user, role: userRole });
        setSession(initialSession);
        setIsAuthenticated(true);
      }
      setLoading(false);
    }).catch(() => {
      if (isMounted) setLoading(false);
    });

    // 15-Second Background Health Poller for instant deleted user eviction
    const pollInterval = setInterval(validateServerSession, 15000);

    // Instant validation on window focus (when user switches back to tab or clicks window)
    const handleWindowFocus = () => validateServerSession();
    window.addEventListener('focus', handleWindowFocus);

    // Real-time Auth State Listener for background token rotation
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, currentSession) => {
      if (!isMounted) return;

      if (event === 'TOKEN_REFRESHED') {
        console.warn('[AuthContext] Background access token rotated successfully by Supabase.');
      }

      if (currentSession?.user) {
        const userRole = await resolveUserRole(currentSession.user);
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
      clearInterval(pollInterval);
      window.removeEventListener('focus', handleWindowFocus);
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
