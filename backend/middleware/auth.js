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

  if (token) {
    // If local dev demo session, bypass JWT verification
    if (token === 'demo-token' || token === 'demo') {
      req.user = {
        id: 'dev-tester-id-123',
        email: 'dev.tester@pramiti.local',
        role: 'user'
      };
      return next();
    }

    try {
      const { data: { user }, error } = await supabase.auth.getUser(token);
      if (error || !user) {
        console.warn('[Auth Middleware] Invalid/deleted user token rejected:', error?.message || 'User not found in Supabase Auth');
        return res.status(401).json({
          success: false,
          error: 'Unauthorized: Account has been deleted or session has expired.'
        });
      }
      req.user = user;
      return next();
    } catch (err) {
      console.warn('[Auth Middleware] Token verification exception:', err.message);
      return res.status(401).json({
        success: false,
        error: 'Unauthorized: Invalid authentication token.'
      });
    }
  }

  // Handle unauthenticated requests: require explicit demo flag or reject with 401
  if (req.body?.isDemo || req.query?.isDemo) {
    req.user = {
      id: 'dev-tester-id-123',
      email: 'dev.tester@pramiti.local',
      role: 'user'
    };
    return next();
  }

  return res.status(401).json({
    success: false,
    error: 'Unauthorized access: Missing authentication credentials.'
  });
}

export default authenticateSupabaseUser;
