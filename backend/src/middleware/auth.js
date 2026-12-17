const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/env');
const User = require('../models/User');
const Donor = require('../models/Donor');
const RecipientOrganization = require('../models/RecipientOrganization');
const Admin = require('../models/Admin');

// Protect routes - authentication required
exports.protect = async (req, res, next) => {
  let token;

  // Check for token in Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route'
    });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET);

    // Attach user to request
    req.user = await User.findById(decoded.id);

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route'
    });
  }
};

// Role-based authorization
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role ${req.user.role} is not authorized to access this route`
      });
    }
    next();
  };
};

// Get user profile based on role
exports.getUserProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;

    let profile = null;

    switch (role) {
      case 'donor':
        profile = await Donor.findOne({ user: userId });
        break;
      case 'recipient':
        profile = await RecipientOrganization.findOne({ user: userId });
        break;
      case 'admin':
        profile = await Admin.findOne({ user: userId });
        break;
    }

    req.profile = profile;
    next();
  } catch (error) {
    next(error);
  }
};

// Optional auth - route can be accessed with or without authentication
exports.optional = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = await User.findById(decoded.id);
    } catch (error) {
      // Token invalid, but continue without user
    }
  }

  next();
};