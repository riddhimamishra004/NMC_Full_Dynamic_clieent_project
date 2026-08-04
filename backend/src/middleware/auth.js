import jwt from 'jsonwebtoken';

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload; // { id, role }
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

export function optionalAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next();
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    // ignore invalid token for optional auth
  }
  next();
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
}

export function requireFranchise(req, res, next) {
  if (!['admin', 'franchise'].includes(req.user?.role)) {
    return res.status(403).json({ message: 'Franchise/Admin access required' });
  }
  next();
}

// Admin panel role guard. Accepts one or more allowed roles, e.g.
// router.use(requireRole('superadmin', 'admin')) — editors excluded.
// Defaults to any admin-panel role (superadmin, admin, editor) when called with no args.
export function requireRole(...roles) {
  const allowed = roles.length ? roles : ['superadmin', 'admin', 'editor'];
  return (req, res, next) => {
    if (!allowed.includes(req.user?.role)) {
      return res.status(403).json({ message: 'You do not have permission to perform this action' });
    }
    next();
  };
}
