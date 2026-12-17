const express = require('express');
const {
  createDonation,
  getDonations,
  getDonation,
  updateDonation,
  deleteDonation,
  getMyDonations,
  getDonationStats,
  getDonationHistory
} = require('../controllers/donationController');
const { protect, authorize } = require('../middleware/auth');
const { body, query } = require('express-validator');

const router = express.Router();

// Public routes
router.get('/', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(['Available', 'Requested', 'Approved', 'Pickup Scheduled', 'Collected', 'Completed', 'Rejected', 'Expired', 'Cancelled']),
  query('category').optional().isMongoId(),
  query('availableAfter').optional(),
  query('availableBefore').optional(),
  query('lat').optional().isFloat(),
  query('lng').optional().isFloat()
], getDonations);

router.get('/stats', protect, authorize('admin'), getDonationStats);

router.get('/:id', getDonation);

// Protected/Donor routes
router.post('/', protect, authorize('donor'), [
  body('category').isMongoId(),
  body('foodName').notEmpty().trim(),
  body('quantity').isFloat({ min: 0.01 }),
  body('unit').isIn(['servings', 'kg', 'grams', 'pieces', 'boxes', 'other']),
  body('preparationDate').isISO8601(),
  body('preparationTime').notEmpty().trim(),
  body('expiryDate').isISO8601(),
  body('pickupLocation.address').notEmpty().trim(),
  body('availableFrom').isISO8601(),
  body('availableTo').isISO8601()
], createDonation);

router.get('/my-donations', protect, authorize('donor'), getMyDonations);
router.get('/history', protect, authorize('donor'), getDonationHistory);

router.put('/:id', protect, authorize('donor'), updateDonation);
router.delete('/:id', protect, authorize('donor'), deleteDonation);

module.exports = router;