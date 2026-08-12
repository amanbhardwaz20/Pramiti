import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL || 'https://rhrlpoivovwwpxrlglxg.supabase.co';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey || 'placeholder');

/**
 * Middleware enforcing Super Admin / Admin role access for Developer Console endpoints
 */
export async function adminOnly(req, res, next) {
  const user = req.user || {};
  const userEmail = user.email || '';
  let userRole = user.role || user.user_metadata?.role || user.app_metadata?.role || 'user';

  let isSuperAdmin = userEmail === 'amankumarmishra341@gmail.com' || userRole === 'super_admin';
  let isAdmin = userRole === 'admin';

  // Fallback: check profiles database table if role claim is not in current JWT token yet
  if (!isSuperAdmin && !isAdmin && (user.id || userEmail)) {
    try {
      let query = supabase.from('profiles').select('role');
      if (user.id) query = query.eq('id', user.id);
      else if (userEmail) query = query.eq('email', userEmail);
      
      const { data: prof } = await query.single();
      if (prof?.role === 'super_admin') isSuperAdmin = true;
      if (prof?.role === 'admin') isAdmin = true;
    } catch (_) {}
  }

  if (!isSuperAdmin && !isAdmin) {
    console.warn(`[Admin Middleware] Unauthorized access attempt by ${userEmail || 'anonymous'}`);
    return res.status(403).json({
      success: false,
      error: 'Forbidden: Access restricted to Admin and Super Admin accounts.'
    });
  }

  req.isAdmin = true;
  req.isSuperAdmin = isSuperAdmin;
  return next();
}

export default adminOnly;
