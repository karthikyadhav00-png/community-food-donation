const express = require('express');
const {
  createRequest,
  getReceivedRequests,
  getMyRequests,
  approveRequest,
  rejectRequest,
  schedulePickup,
  getRequest,
  cancelRequest
} = require('../controllers/requestController');
const { protect, authorize } = require('../middleware/auth');
const { body, query } = require('express-validator');

const router = express.Router();

// Public routes
router.get('/:id', getRequest);

// Protected/Recipient routes - create request and get my requests
router.post('/', protect, authorize('recipient'), [
  body('donation').isMongoId(),
  body('requestedQuantity').isFloat({ min: 0.01 }),
  body('requesterMessage').optional().trim()
], createRequest);

router.get('/my-requests', protect, authorize('recipient'), getMyRequests);
router.get('/my-requests/:id/schedule-pickup', protect, authorize('recipient'), [
  body('scheduledFor').isISO8601(),
  body('pickupLocation').notEmpty().trim()
], schedulePickup);

// Protected/Donor routes - approve/reject requests for their donations
router.put('/:id/approve', protect, authorize('donor'), [
  body('message').optional().trim()
], approveRequest);

router.put('/:id/reject', protect, authorize('donor'), [
  body('message').optional().trim()
], rejectRequest);

// Get received requests (for donors to manage)
router.get('/received', protect, authorize('donor'), getReceivedRequests);

// Both recipient and donor can cancel
router.delete('/:id', protect, cancelRequest);

module.exports = router;