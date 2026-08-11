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
  const token = authHeader && authHeader.startsWith('Bearer ') && authHeader.split(' ')[1] !== 'undefined' && authHeader.split(' ')[1] !== 'null' ? authHeader.split(' ')[1] : null;

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'token_expired',
      message: 'Unauthorized access: Missing authentication credentials.'
    });
  }

  try {
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) {
      console.warn('[Auth Middleware] Invalid/deleted user token rejected:', error?.message || 'User not found in Supabase Auth');
      return res.status(401).json({
        success: false,
        error: 'token_expired',
        message: 'Unauthorized: Session expired or token invalid.'
      });
    }

    req.user = user;
    return next();
  } catch (err) {
    console.warn('[Auth Middleware] Token verification exception:', err.message);
    return res.status(401).json({
      success: false,
      error: 'token_expired',
      message: 'Unauthorized: Invalid authentication token.'
    });
  }
}

export default authenticateSupabaseUser;
