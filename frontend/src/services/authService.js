import { supabase } from '../config/supabaseClient';

export const signInWithGoogle = async () => {
  try {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}`,
        skipBrowserRedirect: true // Validate provider response first to prevent broken redirect loops
      },
    });

    if (error) {
      console.warn('[Google Auth Provider Warning]:', error.message);
      return { fallback: true, error: error.message };
    }

    if (data?.url) {
      // Valid OAuth URL obtained, perform real browser redirect
      window.location.href = data.url;
      return { data };
    }

    return { fallback: true };
  } catch (err) {
    console.warn('[Google Auth Exception]:', err.message);
    return { fallback: true, error: err.message };
  }
};

export const signOut = async () => {
  try {
    await supabase.auth.signOut();
  } catch (e) {
    console.warn('Sign out warning:', e);
  }
};
