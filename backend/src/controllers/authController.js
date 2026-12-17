const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User');
const Donor = require('../models/Donor');
const RecipientOrganization = require('../models/RecipientOrganization');
const Admin = require('../models/Admin');
const { JWT_SECRET, JWT_EXPIRE } = require('../config/env');

// @desc    Register a new user (donor or recipient)
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { email, password, role, name, phone, organization, address, organizationName, type, description } = req.body;

    // Validate role
    if (!['donor', 'recipient'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role. Must be "donor" or "recipient"'
      });
    }

    // Check if user already exists
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    user = new User({
      email,
      password: hashedPassword,
      role
    });

    await user.save();

    let profile = null;
    let profileData = {};

    if (role === 'donor') {
      // Create donor profile
      profile = new Donor({
        user: user._id,
        name: name || '',
        phone: phone || '',
        organization: organization || '',
        address: address || ''
      });
      await profile.save();
      profileData = { id: profile._id, name: profile.name, phone: profile.phone };
    } else if (role === 'recipient') {
      // Validation for recipient
      if (!organizationName || !phone || !address || !type) {
        return res.status(400).json({
          success: false,
          message: 'Missing required fields for recipient organization'
        });
      }

      // Create recipient organization profile
      profile = new RecipientOrganization({
        user: user._id,
        organizationName,
        phone,
        address,
        type,
        description: description || '',
        isVerified: false // Requires admin verification
      });
      await profile.save();
      profileData = { id: profile._id, organizationName: profile.organizationName, type: profile.type, isVerified: profile.isVerified };
    }

    // Generate token
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: JWT_EXPIRE });

    res.status(201).json({
      success: true,
      token,
      data: {
        user: {
          id: user._id,
          email: user.email,
          role: user.role,
          isVerified: user.isVerified
        },
        profile: profileData
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { email, password } = req.body;

    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check if password matches
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Get user profile based on role
    let profile = null;
    let profileId = null;

    switch (user.role) {
      case 'donor':
        profile = await Donor.findOne({ user: user._id });
        if (profile) profileId = profile._id;
        break;
      case 'recipient':
        profile = await RecipientOrganization.findOne({ user: user._id });
        if (profile) profileId = profile._id;
        break;
      case 'admin':
        profile = await Admin.findOne({ user: user._id });
        if (profile) profileId = profile._id;
        break;
    }

    // Generate token
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: JWT_EXPIRE });

    res.status(200).json({
      success: true,
      token,
      data: {
        user: {
          id: user._id,
          email: user.email,
          role: user.role,
          isVerified: user.isVerified
        },
        profile: profile ? { id: profileId, ...profile.toObject() } : null
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;

    let profile = null;
    let profileType = null;

    switch (role) {
      case 'donor':
        profile = await Donor.findOne({ user: userId });
        profileType = 'donor';
        break;
      case 'recipient':
        profile = await RecipientOrganization.findOne({ user: userId });
        profileType = 'recipient';
        break;
      case 'admin':
        profile = await Admin.findOne({ user: userId });
        profileType = 'admin';
        break;
    }

    res.status(200).json({
      success: true,
      data: {
        user: req.user,
        profile: profile ? { ...profile.toObject(), type: profileType } : null
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
exports.logout = async (req, res, next) => {
  res.status(200).json({
    success: true,
    message: 'User logged out successfully'
  });
};