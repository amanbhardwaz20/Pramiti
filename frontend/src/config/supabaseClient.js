import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://rhrlpoivovwwpxrlglxg.supabase.co';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJocmxwb2l2b3Z3d3B4cmxnbHhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYyODA2OTAsImV4cCI6MjEwMTg1NjY5MH0.placeholder';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    autoRefreshToken: true,   // Automatically rotates 1-hour access tokens in the background
    persistSession: true,     // Persists session up to the 30-day refresh token limit
    detectSessionInUrl: true,
    storageKey: 'pramiti-auth-token'
  }
});

export default supabase;
