import React, { useState, useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import LandingPage from './components/LandingPage';
import WorkspaceShell from './components/WorkspaceShell';
import PramitiLogo from './components/PramitiLogo';
import { supabase } from './config/supabaseClient';
import { signInWithGoogle, signOut } from './services/authService';
import { ThemeProvider } from './context/ThemeContext';
import { ChatProvider } from './context/ChatContext';
import { AuthProvider } from './context/AuthContext';

export default function App() {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);
  const [oauthError, setOauthError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    // 1. Log incoming URL redirect errors if any
    const hash = window.location.hash;
    const search = window.location.search;
    if (hash.includes('error=') || search.includes('error=')) {
      const urlObj = new URL((window.location.href).replace('#', '?'));
      const code = urlObj.searchParams.get('error_code') || urlObj.searchParams.get('error');
      const desc = urlObj.searchParams.get('error_description') || 'No description provided';
      console.warn('[OAuth Diagnostic] Redirect Error:', code, desc);
      setOauthError({ code, desc, raw: window.location.href });
    }

    // 2. Initial Active Session Check (Server User Validation & Deleted User Eviction)
    supabase.auth.getUser().then(({ data: { user: serverUser }, error: userErr }) => {
      if (!isMounted) return;
      if (userErr || !serverUser) {
        if (userErr) console.warn('[Auth Check] User account no longer exists on server (deleted or revoked):', userErr.message);
        supabase.auth.signOut().catch(() => {});
        try {
          localStorage.clear();
          sessionStorage.clear();
        } catch (_) {}
        setUser(null);
        setIsAuthenticated(false);
        setLoading(false);
      } else {
        const userRole = serverUser.email === 'amankumarmishra341@gmail.com' ? 'super_admin' : 'user';

        // Safely isolate user message caches if user ID changed without wiping auth tokens
        const lastKnownUser = localStorage.getItem('pramiti_last_active_user_id');
        if (lastKnownUser && lastKnownUser !== serverUser.id) {
          console.log('[AuthContext] Switch in user account detected. Isolating conversation cache...');
          Object.keys(localStorage).forEach(key => {
            if (key.startsWith('pramiti_msgs_') || key.startsWith('pramiti_active_thread')) {
              localStorage.removeItem(key);
            }
          });
        }
        localStorage.setItem('pramiti_last_active_user_id', serverUser.id);

        setUser({ ...serverUser, role: userRole });
        setIsAuthenticated(true);
        setLoading(false);
      }
    }).catch(err => {
      console.error('Session retrieval failure:', err);
      if (isMounted) setLoading(false);
    });

    // 3. Supabase Auth State Change Listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!isMounted) return;
      console.log('Supabase Auth State Transition Event:', event);

      if (event === 'SIGNED_IN' && session?.user) {
        const userRole = session.user.email === 'amankumarmishra341@gmail.com' ? 'super_admin' : 'user';
        setUser({ ...session.user, role: userRole });
        setIsAuthenticated(true);
        setLoading(false);
        setAuthError(null);
        setOauthError(null);
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setIsAuthenticated(false);
        setLoading(false);
      } else if (event === 'USER_UPDATED' && session?.user) {
        const userRole = session.user.email === 'amankumarmishra341@gmail.com' ? 'super_admin' : 'user';
        setUser({ ...session.user, role: userRole });
      }
    });

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  const handleGoogleSignIn = async () => {
    try {
      setAuthError(null);
      setOauthError(null);
      await signInWithGoogle();
    } catch (err) {
      console.error('Google Sign-In caught error:', err);
      setAuthError(err.message || 'Failed to authenticate with Google. Verify OAuth credentials.');
    }
  };

  const handleLogout = async () => {
    try {
      await signOut();
      setUser(null);
      setIsAuthenticated(false);
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-[#060607] flex flex-col items-center justify-center text-white z-50">
        <div className="w-12 h-12 rounded-2xl overflow-hidden border border-white/15 p-0.5 bg-[#11141D] shadow-2xl mb-4 animate-pulse">
          <PramitiLogo className="w-full h-full rounded-xl" />
        </div>
        <div className="font-serif-luxury italic text-2xl text-white font-bold tracking-tight">
          Pramiti
        </div>
        <p className="text-xs text-[#FACC15]/80 font-mono-code mt-2 tracking-widest uppercase">
          Initializing Engine...
        </p>
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <AuthProvider>
          <ChatProvider>
          <div className="w-full h-full bg-[var(--bg-root)] text-[var(--text-main)] font-sans antialiased overflow-hidden">
            {oauthError && (
              <div className="bg-red-500/20 border border-red-500 text-red-200 p-4 m-4 rounded-lg text-sm font-mono z-50 fixed top-0 left-0 right-0 max-w-4xl mx-auto shadow-2xl backdrop-blur-md">
                <p className="font-bold">OAuth Redirect Error Detected:</p>
                <p><strong>Code:</strong> {oauthError.code}</p>
                <p><strong>Description:</strong> {decodeURIComponent(oauthError.desc)}</p>
                <p className="text-xs opacity-60 mt-2 break-all"><strong>Full URL:</strong> {oauthError.raw}</p>
              </div>
            )}

            {(!isAuthenticated || !user) ? (
              <div className="w-full h-full overflow-y-auto overflow-x-hidden">
                <LandingPage
                  onGoogleSignIn={handleGoogleSignIn}
                  authError={authError}
                  isAuthenticated={isAuthenticated}
                />
              </div>
            ) : (
              <WorkspaceShell
                user={user}
                onLogout={handleLogout}
              />
            )}
          </div>
        </ChatProvider>
      </AuthProvider>
    </ThemeProvider>
    </MotionConfig>
  );
}
