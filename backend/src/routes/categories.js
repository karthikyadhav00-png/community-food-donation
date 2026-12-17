const express = require('express');
const { getCategories, getCategory, createCategory, updateCategory, deleteCategory } = require('../controllers/categoryController');
const { protect, authorize } = require('../middleware/auth');
const { body } = require('express-validator');

const router = express.Router();

// Public routes
router.get('/', getCategories);
router.get('/:id', getCategory);

// Protected/Admin routes
router.post('/', protect, authorize('admin'), [
  body('name').notEmpty(),
  body('description').optional().trim()
], createCategory);

router.put('/:id', protect, authorize('admin'), [
  body('name').optional().notEmpty(),
  body('icon').optional().trim(),
  body('description').optional().trim()
], updateCategory);

router.delete('/:id', protect, authorize('admin'), deleteCategory);

module.exports = router;