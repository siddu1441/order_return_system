const jwt = require('jsonwebtoken');

if (!process.env.JWT_SECRET && process.env.NODE_ENV === 'production') {
  throw new Error('FATAL: JWT_SECRET environment variable is required in production.');
}

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-key-change-in-production';

/**
 * Authenticates the request by verifying a JWT from the Authorization header.
 * Attaches { id, email, role } to req.user on success.
 */
const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication required. Provide a valid Bearer token.' });
    }

    const token = authHeader.split(' ')[1];

    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
    };

    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token has expired. Please log in again.' });
    }
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token.' });
    }
    next(err);
  }
};

/**
 * Requires the authenticated user to have the 'admin' role.
 * Must be used AFTER the authenticate middleware.
 */
const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required.' });
  }

  next();
};

/**
 * Factory that returns middleware enforcing resource ownership.
 *
 * @param {Function} getResourceUserId - async function (req) => userId | null
 *   Receives the request and should return the user_id that owns the resource,
 *   or null if the resource was not found.
 *
 * Admins bypass the ownership check.
 */
const requireOwnership = (getResourceUserId) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Authentication required.' });
      }

      // Admins can access any resource
      if (req.user.role === 'admin') {
        return next();
      }

      const resourceUserId = await getResourceUserId(req);

      if (resourceUserId === null) {
        return res.status(404).json({ error: 'Resource not found.' });
      }

      if (resourceUserId !== req.user.id) {
        return res.status(403).json({ error: 'You do not have access to this resource.' });
      }

      next();
    } catch (err) {
      next(err);
    }
  };
};

module.exports = { authenticate, requireAdmin, requireOwnership, JWT_SECRET };
