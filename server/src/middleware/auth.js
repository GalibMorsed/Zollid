// Express authentication and authorization middleware.
import { verifyToken } from '../utils/auth.js';

// Requires a valid Bearer token and attaches the decoded user to the request.
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  try {
    // Downstream routes use req.user.id and req.user.role for data filtering.
    req.user = verifyToken(token);
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired session' });
  }
}

// Restricts a route group to a specific role, such as employee or manager.
export function requireRole(role) {
  return (req, res, next) => {
    if (req.user?.role !== role) {
      return res.status(403).json({ message: 'Access denied' });
    }

    return next();
  };
}
