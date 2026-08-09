import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://rhrlpoivovwwpxrlglxg.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJocmxwb2l2b3Z3d3B4cmxnbHhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYyODA2OTAsImV4cCI6MjEwMTg1NjY5MH0.placeholder';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    storageKey: 'pramiti-auth-token',
  },
});

export default supabase;
