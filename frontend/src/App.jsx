import React, { useState, useEffect } from 'react';
import { supabase } from './config/supabaseClient';
import { signInWithGoogle, signOut } from './services/authService';
import { AuthProvider } from './context/AuthContext';
import { ChatProvider } from './context/ChatContext';

export default function App() {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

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

  if (loading) {
    return null;
  }

  return (
    <AuthProvider>
      <ChatProvider>
        <main className="min-h-screen w-full flex items-center justify-center p-6">
          <div className="text-center space-y-4">
            <h1 className="text-2xl font-semibold">Pramiti AI — Clean UI Slate</h1>
            {!isAuthenticated ? (
              <button
                onClick={() => signInWithGoogle()}
                className="px-4 py-2 rounded border border-current cursor-pointer"
              >
                Sign In with Google
              </button>
            ) : (
              <div className="space-y-3">
                <p className="text-sm opacity-75">Signed in as {user?.email}</p>
                <button
                  onClick={() => signOut()}
                  className="px-4 py-2 rounded border border-current cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </main>
      </ChatProvider>
    </AuthProvider>
  );
}
