import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL || 'https://rhrlpoivovwwpxrlglxg.supabase.co';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey || 'placeholder');

/**
 * Middleware to validate Authorization: Bearer <token> header via Supabase Auth
 */
export async function authenticateSupabaseUser(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

  if (token) {
    try {
      const { data: { user }, error } = await supabase.auth.getUser(token);
      if (!error && user) {
        req.user = user;
        return next();
      }
    } catch (err) {
      console.warn('[Auth Middleware] JWT token verification notice:', err.message);
    }
  }

  // Graceful fallback for demo sessions, development mode, or guest users
  req.user = {
    id: '00000000-0000-0000-0000-000000000000',
    email: 'guest.demo@pramiti.local',
    role: 'user'
  };
  return next();
}

export default authenticateSupabaseUser;
