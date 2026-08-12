/**
 * Middleware enforcing strict Super Admin role access for Developer Console endpoints
 */
export function adminOnly(req, res, next) {
  const user = req.user || {};
  const userEmail = user.email || '';
  const userRole = user.role || user.user_metadata?.role || user.app_metadata?.role || 'user';

  const isSuperAdmin = userEmail === 'amankumarmishra341@gmail.com' || userRole === 'super_admin';

  if (!isSuperAdmin) {
    console.warn(`[Admin Middleware] Unauthorized access attempt by ${userEmail || 'anonymous'}`);
    return res.status(403).json({
      success: false,
      error: 'Forbidden: Access restricted strictly to Super Admin.'
    });
  }

  req.isAdmin = true;
  req.isSuperAdmin = true;
  return next();
}

export default adminOnly;
