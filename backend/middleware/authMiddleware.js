const jwt = require('jsonwebtoken');
const User = require('../models/User');

const { getDbStatus } = require('../config/db');

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      const isOffline = !getDbStatus();
      
      if (!isOffline) {
        try {
          req.user = await User.findById(decoded.id).select('-password').maxTimeMS(1000);
          if (req.user) return next();
        } catch (dbErr) {
          console.warn('DB Auth lookup timed out or failed. Passing to stateless ledger.');
        }
      }

      // Stateless Fallback (for Resilience Mode)
      req.user = {
        _id: decoded.id,
        id: decoded.id,
        name: decoded.name || 'Student',
        email: decoded.email || 'student@college.edu',
        role: decoded.role || 'student'
      };
      
      next();
    } catch (error) {
      res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    if (!res.headersSent) {
      res.status(401).json({ message: 'Not authorized, no token' });
    }
  }
};

const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'You do not have permission to perform this action' });
    }
    next();
  };
};

module.exports = { protect, restrictTo };
