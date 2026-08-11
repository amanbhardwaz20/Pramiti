import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import WorkspaceShell from './components/WorkspaceShell';
import { supabase } from './config/supabaseClient';
import { signInWithGoogle, signOut } from './services/authService';
import { ThemeProvider } from './context/ThemeContext';
import { ChatProvider } from './context/ChatContext';

/**
 * Utility function to decode JWT payload safely on client
 */
function parseJwt(token) {
  try {
    const base64Url = token.split('.')[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

export default function App() {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);
  const [oauthError, setOauthError] = useState(null);

  const [sidebarOpen, setSidebarOpen] = useState(false);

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

    // 2. Initial Active Session Check (Server User Validation & Cache Isolation)
    supabase.auth.getUser().then(({ data: { user: serverUser }, error: userErr }) => {
      if (!isMounted) return;
      if (userErr || !serverUser) {
        if (userErr) console.warn('[Auth Check] Server session validation notice:', userErr.message);
        // User was deleted from Supabase Auth or token revoked -> sign out & purge local cache
        supabase.auth.signOut().catch(() => {});
        try {
          Object.keys(localStorage).forEach(k => {
            if (k.startsWith('pramiti_')) localStorage.removeItem(k);
          });
        } catch (_) {}
        setUser(null);
        setIsAuthenticated(false);
        setLoading(false);
      } else {
        const userRole = serverUser.email === 'amankumarmishra341@gmail.com' ? 'super_admin' : 'user';

        // Cross-check: Purge stale browser data if user ID changed or user re-created
        const lastUserId = localStorage.getItem('pramiti_active_user_id');
        if (lastUserId !== serverUser.id) {
          console.warn('[Auth Check] User ID changed or fresh account session. Purging legacy local caches...');
          try {
            Object.keys(localStorage).forEach(k => {
              if (k.startsWith('pramiti_')) localStorage.removeItem(k);
            });
          } catch (_) {}
          localStorage.setItem('pramiti_active_user_id', serverUser.id);
        }

        setUser({ ...serverUser, role: userRole });
        setIsAuthenticated(true);
        setLoading(false);
      }
    }).catch(err => {
      console.warn('Session check notice:', err);
      if (isMounted) setLoading(false);
    });

    // 3. Real-time Subscription for Auth State Changes (Handles Google OAuth Redirects)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!isMounted) return;

      if (session?.user) {
        const { data: { user: verifiedUser }, error: verifyErr } = await supabase.auth.getUser();
        if (verifyErr || !verifiedUser) {
          console.warn('[Auth State] User account no longer exists in Supabase. Revoking session...');
          await supabase.auth.signOut().catch(() => {});
          try {
            Object.keys(localStorage).forEach(k => {
              if (k.startsWith('pramiti_')) localStorage.removeItem(k);
            });
          } catch (_) {}
          setUser(null);
          setIsAuthenticated(false);
        } else {
          const userRole = verifiedUser.email === 'amankumarmishra341@gmail.com' ? 'super_admin' : 'user';
          
          const lastUserId = localStorage.getItem('pramiti_active_user_id');
          if (lastUserId !== verifiedUser.id) {
            try {
              Object.keys(localStorage).forEach(k => {
                if (k.startsWith('pramiti_')) localStorage.removeItem(k);
              });
            } catch (_) {}
            localStorage.setItem('pramiti_active_user_id', verifiedUser.id);
          }

          setUser({ ...verifiedUser, role: userRole });
          setIsAuthenticated(true);
        }
      } else if (event === 'SIGNED_OUT') {
        try {
          Object.keys(localStorage).forEach(k => {
            if (k.startsWith('pramiti_')) localStorage.removeItem(k);
          });
        } catch (_) {}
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
    const res = await signInWithGoogle();
    if (res?.error) {
      setAuthError(res.error.message || 'Google sign in failed.');
    }
  };

  const handleLogout = async () => {
    await signOut();
    try {
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('pramiti_')) localStorage.removeItem(key);
      });
    } catch (_) {}
    setUser(null);
    setIsAuthenticated(false);
  };

  if (loading) {
    return (
      <ThemeProvider>
        <div className="flex h-[100dvh] w-full items-center justify-center bg-[var(--bg-root)] text-white font-sans">
          <div className="flex items-center gap-3">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-[var(--primary-color)] border-t-transparent" />
            <span className="text-sm font-medium text-gray-300">Authenticating Pramiti Session...</span>
          </div>
        </div>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <ChatProvider>
        <div className="flex h-screen w-full overflow-hidden bg-[var(--bg-root)] text-white relative">
          {oauthError && (
            <div className="bg-red-500/20 border border-red-500 text-red-200 p-4 m-4 rounded-lg text-sm font-mono z-50 fixed top-0 left-0 right-0 max-w-4xl mx-auto shadow-2xl backdrop-blur-md">
              <p className="font-bold">OAuth Redirect Error Detected:</p>
              <p><strong>Code:</strong> {oauthError.code}</p>
              <p><strong>Description:</strong> {decodeURIComponent(oauthError.desc)}</p>
              <p className="text-xs opacity-60 mt-2 break-all"><strong>Full URL:</strong> {oauthError.raw}</p>
            </div>
          )}

          {sidebarOpen && (
            <div
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
            />
          )}

          {!isAuthenticated || !user ? (
            <LandingPage
              onGoogleSignIn={handleGoogleSignIn}
              authError={authError}
            />
          ) : (
            <WorkspaceShell
              user={user}
              onLogout={handleLogout}
              sidebarOpen={sidebarOpen}
              setSidebarOpen={setSidebarOpen}
            />
          )}
        </div>
      </ChatProvider>
    </ThemeProvider>
  );
}
