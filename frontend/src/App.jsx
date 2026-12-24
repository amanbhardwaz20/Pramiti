import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import LandingPage from './components/LandingPage';
import WorkspaceShell from './components/WorkspaceShell';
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
      <div className="fixed inset-0 bg-[#050507] flex flex-col items-center justify-center text-white z-50 select-none">
        <div className="relative w-16 h-16 flex items-center justify-center mb-4">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-0 rounded-full border-2 border-transparent border-t-violet-500 border-r-indigo-400/50"
          />
          <div className="w-11 h-11 rounded-2xl overflow-hidden border border-white/10 p-0.5 bg-white/[0.03] shadow-2xl">
            <img src="/logo.png" alt="Pramiti" className="w-full h-full object-cover rounded-xl" />
          </div>
        </div>
        <div className="font-serif-luxury italic text-2xl text-white font-bold tracking-tight">
          Pramiti
        </div>
        <motion.p
          animate={{ opacity: [0.35, 0.85, 0.35] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          className="text-xs text-white/40 font-mono-code mt-2 tracking-widest uppercase"
        >
          Initializing Engine...
        </motion.p>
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

              <AnimatePresence mode="wait">
                {(!isAuthenticated || !user) ? (
                  <motion.div
                    key="landing-route"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="w-full h-full overflow-y-auto overflow-x-hidden"
                  >
                    <LandingPage
                      onGoogleSignIn={handleGoogleSignIn}
                      authError={authError}
                      isAuthenticated={isAuthenticated}
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    key="workspace-route"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="w-full h-full"
                  >
                    <WorkspaceShell
                      user={user}
                      onLogout={handleLogout}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </ChatProvider>
        </AuthProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
