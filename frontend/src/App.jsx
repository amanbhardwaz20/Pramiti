import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import WorkspaceShell from './components/WorkspaceShell';
import { supabase } from './config/supabaseClient';
import { signInWithGoogle, signOut } from './services/authService';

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
  const [demoUser, setDemoUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);
  const [oauthError, setOauthError] = useState(null);

  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const handleAuthInitialization = async () => {
      const hash = window.location.hash;
      const search = window.location.search;

      // 1. Log incoming URL redirect errors if any
      if (hash.includes('error=') || search.includes('error=')) {
        const urlObj = new URL((window.location.href).replace('#', '?'));
        const code = urlObj.searchParams.get('error_code') || urlObj.searchParams.get('error');
        const desc = urlObj.searchParams.get('error_description') || 'No description provided';
        console.warn('[OAuth Diagnostic] Redirect Error:', code, desc);
        setOauthError({ code, desc, raw: window.location.href });
      }

      // 2. Direct Instant JWT Parsing from OAuth Redirect Hash (#access_token=...)
      if (hash && hash.includes('access_token=')) {
        try {
          const params = new URLSearchParams(hash.replace('#', '?'));
          const accessToken = params.get('access_token');
          const refreshToken = params.get('refresh_token');

          if (accessToken) {
            // Attempt Supabase setSession
            if (refreshToken) {
              await supabase.auth.setSession({
                access_token: accessToken,
                refresh_token: refreshToken
              }).catch(e => console.warn('setSession notice:', e.message));
            }

            // Decode JWT directly to guarantee instant session entry without 401 blocking
            const jwtUser = parseJwt(accessToken);
            if (jwtUser && jwtUser.email) {
              const isSuper = jwtUser.email === 'amankumarmishra341@gmail.com';
              const authenticatedUser = {
                id: jwtUser.sub || 'usr-' + Date.now(),
                email: jwtUser.email,
                user_metadata: jwtUser.user_metadata || { full_name: jwtUser.email.split('@')[0] },
                role: isSuper ? 'super_admin' : 'user'
              };

              setUser(authenticatedUser);
              setIsAuthenticated(true);
              window.history.replaceState(null, '', window.location.pathname);
              setLoading(false);
              return;
            }
          }
        } catch (e) {
          console.warn('[OAuth Hash Token Parse Error]:', e);
        }
      }

      // 3. Standard Active Session Check
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const userRole = session.user.email === 'amankumarmishra341@gmail.com' ? 'super_admin' : 'user';
          setUser({ ...session.user, role: userRole });
          setIsAuthenticated(true);
        }
      } catch (err) {
        console.error('Session check error:', err);
      } finally {
        setLoading(false);
      }
    };

    handleAuthInitialization();

    // 4. Real-time Subscription for Auth State Changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const userRole = session.user.email === 'amankumarmishra341@gmail.com' ? 'super_admin' : 'user';
        setUser({ ...session.user, role: userRole });
        setIsAuthenticated(true);
        if (window.location.hash) {
          window.history.replaceState(null, '', window.location.pathname);
        }
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setDemoUser(null);
        setIsAuthenticated(false);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    const res = await signInWithGoogle();

    if (res?.fallback) {
      // Activate local developer test user (role: 'user')
      const fallbackUser = {
        id: 'dev-tester-id-123',
        email: 'dev.tester@pramiti.local',
        user_metadata: { full_name: 'Dev Tester' },
        role: 'user'
      };
      setDemoUser(fallbackUser);
      setUser(fallbackUser);
      setIsAuthenticated(true);
    }
  };

  const handleStartDemoSession = () => {
    const fallbackUser = {
      id: 'dev-tester-id-123',
      email: 'dev.tester@pramiti.local',
      user_metadata: { full_name: 'Dev Tester' },
      role: 'user'
    };
    setDemoUser(fallbackUser);
    setUser(fallbackUser);
    setIsAuthenticated(true);
  };

  const handleLogout = async () => {
    await signOut();
    setUser(null);
    setDemoUser(null);
    setIsAuthenticated(false);
  };

  if (loading) {
    return (
      <div className="flex h-[100dvh] w-full items-center justify-center bg-[#0d1117] text-white font-sans">
        <div className="flex items-center gap-3">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#6366F1] border-t-transparent" />
          <span className="text-sm font-medium text-[#CBD5E1]">Authenticating Pramiti Session...</span>
        </div>
      </div>
    );
  }

  const activeUser = user || demoUser;

  return (
    <div className="h-[100dvh] w-full flex overflow-hidden bg-[#0d1117] relative">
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

      {!isAuthenticated || !activeUser ? (
        <LandingPage
          onGoogleSignIn={handleGoogleSignIn}
          onDemoLogin={handleStartDemoSession}
          authError={authError}
        />
      ) : (
        <WorkspaceShell
          user={activeUser}
          onLogout={handleLogout}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
        />
      )}
    </div>
  );
}
