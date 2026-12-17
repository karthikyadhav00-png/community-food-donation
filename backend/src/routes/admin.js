const express = require('express');
const {
  getStats,
  getAllUsers,
  getAllDonors,
  getAllOrganizations,
  verifyOrganization,
  rejectOrganization,
  removeExpiredDonations,
  removeDonation,
  getAllDonations,
  getAllComplaints,
  updateComplaint,
  getDonationReports,
  getMonthlyStats,
  getYearlyStats,
  deleteUser
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');
const { body, query } = require('express-validator');

const router = express.Router();

// All admin routes are protected and require admin role
router.use(protect, authorize('admin'));

// Dashboard stats
router.get('/stats', getStats);

// User management
router.get('/users', getAllUsers);
router.get('/donors', getAllDonors);
router.get('/organizations', [
  query('verified').optional().isBoolean()
], getAllOrganizations);
router.delete('/users/:id', deleteUser);

// Organization verification
router.put('/organizations/:id/verify', verifyOrganization);
router.put('/organizations/:id/reject', [
  body('reason').notEmpty().trim()
], rejectOrganization);

// Donation management
router.get('/donations', [
  query('status').optional().isIn(['Available', 'Requested', 'Approved', 'Pickup Scheduled', 'Collected', 'Completed', 'Rejected', 'Expired', 'Cancelled'])
], getAllDonations);
router.delete('/donations/expire', removeExpiredDonations);
router.delete('/donations/:id', removeDonation);

// Complaints management
router.get('/complaints', [
  query('status').optional().isIn(['pending', 'in_review', 'resolved', 'dismissed'])
], getAllComplaints);
router.put('/complaints/:id', updateComplaint);

// Reports
router.get('/reports/donations', getDonationReports);
router.get('/reports/monthly', getMonthlyStats);
router.get('/reports/yearly', getYearlyStats);

module.exports = router;