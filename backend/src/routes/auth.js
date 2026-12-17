const express = require('express');
const { register, login, getMe, logout } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { body } = require('express-validator');

const router = express.Router();

// Validation middleware for registration
const validateRegister = [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('role').isIn(['donor', 'recipient']),
  body('name').if(body('role').equals('donor')).notEmpty().withMessage('Name is required for donors'),
  body('phone').if(body('role').equals('donor')).notEmpty().withMessage('Phone is required for donors'),
  body('organizationName').if(body('role').equals('recipient')).notEmpty().withMessage('Organization name is required'),
  body('phone').if(body('role').equals('recipient')).notEmpty().withMessage('Phone is required'),
  body('address').if(body('role').equals('recipient')).notEmpty().withMessage('Address is required'),
  body('type').if(body('role').equals('recipient')).isIn(['charity', 'nonprofit', 'soup_kitchen', 'other'])
];

const validateLogin = [
  body('email').isEmail().normalizeEmail(),
  body('password').exists()
];

// Register route
router.post('/register', validateRegister, register);

// Login route
router.post('/login', validateLogin, login);

// Get current user
router.get('/me', protect, getMe);

// Logout route
router.post('/logout', protect, logout);

module.exports = router;