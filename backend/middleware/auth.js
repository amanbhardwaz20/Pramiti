import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL || 'https://rhrlpoivovwwpxrlglxg.supabase.co';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey || 'placeholder');

/**
 * Strict Middleware: Validates Authorization Bearer token with Supabase Auth.
 * NO test users, NO guest users, NO demo users. Strictly requires real valid token.
 */
export async function authenticateSupabaseUser(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith('Bearer ') && authHeader.split(' ')[1] !== 'undefined' && authHeader.split(' ')[1] !== 'null' ? authHeader.split(' ')[1] : null;

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'unauthorized',
      message: 'Access denied: Authentication required. Please log in to access Pramiti AI.'
    });
  }

  try {
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) {
      console.warn('[Auth Middleware] Invalid or revoked token rejected:', error?.message || 'User token invalid');
      return res.status(401).json({
        success: false,
        error: 'unauthorized',
        message: 'Access denied: Invalid or expired session token. Please log in again.'
      });
    }

    req.user = user;
    return next();
  } catch (err) {
    console.warn('[Auth Middleware] Token verification exception:', err.message);
    return res.status(401).json({
      success: false,
      error: 'unauthorized',
      message: 'Access denied: Invalid authentication token.'
    });
  }
}

export default authenticateSupabaseUser;
