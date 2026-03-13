const jwt = require('jsonwebtoken');

// Simple authentication middleware
exports.authenticate = async (req, res, next) => {
  // Try to parse JWT from Authorization header; fall back to dev mock
  const authHeader = req.headers.authorization || req.headers.Authorization;
  if (authHeader && typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'test-secret-key');
      // Ensure token matches server-side active session
      try {
        const sessionStore = require('../utils/sessionStore');
        const active = await sessionStore.get(decoded.id);
        if (!active || active !== token) {
          return res.status(401).json({ success: false, error: 'Session invalid or expired' });
        }
      } catch (e) {
        // session store unavailable -> treat as invalid in production
        if (process.env.NODE_ENV !== 'development') {
          return res.status(401).json({ success: false, error: 'Session verification failed' });
        }
      }
      req.user = {
        id: decoded.id,
        role: decoded.role,
        email: decoded.email,
        name: decoded.name,
      };
      return next();
    } catch (err) {
      console.warn('Invalid token, falling back to dev mock')
    }
  }

  // Development fallback only when explicitly in development
  if (process.env.NODE_ENV === 'development') {
    req.user = { id: 1, role: 'resident' };
    return next();
  }

  // In non-development environments require a valid token
  return res.status(401).json({ success: false, error: 'Authentication required' });
};

exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Not authenticated' });
    }

    if (roles.length === 0) return next();

    if (roles.includes(req.user.role)) return next();

    return res.status(403).json({ success: false, error: 'Forbidden' });
  };
};

// ADD THIS: Error handler function
exports.errorHandler = (err, req, res, next) => {
  console.error('Server Error:', err.message);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
};
