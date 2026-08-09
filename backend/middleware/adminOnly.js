/**
 * Middleware enforcing Super Admin / Admin role access for Developer Console endpoints
 */
export function adminOnly(req, res, next) {
  const user = req.user || {};
  const userEmail = user.email || '';
  const userRole = user.role || user.app_metadata?.role || 'user';

  const isSuperAdmin = userEmail === 'amankumarmishra341@gmail.com' || userRole === 'super_admin';
  const isAdmin = userRole === 'admin';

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
