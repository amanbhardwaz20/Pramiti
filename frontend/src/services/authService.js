import { supabase } from '../config/supabaseClient';

export const signInWithGoogle = async () => {
  try {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}`,
        queryParams: {
          prompt: 'select_account'
        }
      },
    });

    if (error) {
      console.warn('[Google Auth Provider Warning]:', error.message);
      return { fallback: true, error: error.message };
    }

    return { data };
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
  } finally {
    try {
      localStorage.removeItem('pramiti_active_user_id');
      localStorage.removeItem('pramiti_token_limit');
      localStorage.removeItem('pramiti_custom_system_prompt');
    } catch (_) {}
    window.location.href = '/login';
  }
};
