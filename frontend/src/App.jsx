import React, { useState, useEffect } from 'react';
import { MotionConfig, AnimatePresence, motion } from 'motion/react';
import { supabase } from './config/supabaseClient';
import { signInWithGoogle, signOut } from './services/authService';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { ChatProvider } from './context/ChatContext';
import LandingPage from './components/LandingPage';
import WorkspaceShell from './components/WorkspaceShell';

export default function App() {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    supabase.auth
      .getUser()
      .then(({ data: { user: serverUser }, error }) => {
        if (!isMounted) return;
        if (error || !serverUser) {
          setUser(null);
          setIsAuthenticated(false);
        } else {
          const role = serverUser.email === 'amankumarmishra341@gmail.com' ? 'super_admin' : 'user';
          const lastUser = localStorage.getItem('pramiti_last_active_user_id');
          if (lastUser && lastUser !== serverUser.id) {
            Object.keys(localStorage).forEach((k) => {
              if (k.startsWith('pramiti_msgs_') || k.startsWith('pramiti_active_thread')) {
                localStorage.removeItem(k);
              }
            });
          }
          localStorage.setItem('pramiti_last_active_user_id', serverUser.id);
          setUser({ ...serverUser, role });
          setIsAuthenticated(true);
        }
        setLoading(false);
      })
      .catch(() => {
        if (isMounted) setLoading(false);
      });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;
      if (session?.user) {
        const role = session.user.email === 'amankumarmishra341@gmail.com' ? 'super_admin' : 'user';
        setUser({ ...session.user, role });
        setIsAuthenticated(true);
        setAuthError(null);
      } else {
        setUser(null);
        setIsAuthenticated(false);
      }
      setLoading(false);
    });

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    const result = await signInWithGoogle();
    if (result?.error) setAuthError(result.error);
  };

  const handleLogout = async () => {
    await signOut();
    setUser(null);
    setIsAuthenticated(false);
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-[var(--bg)] flex items-center justify-center">
        <span className="text-sm font-medium text-[var(--fg-muted)] font-mono-ui">
          Pramiti
        </span>
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <AuthProvider>
          <ChatProvider>
            <AnimatePresence mode="wait" initial={false}>
              {!isAuthenticated || !user ? (
                <motion.div
                  key="landing"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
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
                  key="workspace"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="w-full h-full"
                >
                  <WorkspaceShell user={user} onLogout={handleLogout} />
                </motion.div>
              )}
            </AnimatePresence>
          </ChatProvider>
        </AuthProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
