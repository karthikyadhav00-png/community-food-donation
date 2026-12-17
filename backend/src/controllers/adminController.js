const { validationResult } = require('express-validator');
const User = require('../models/User');
const Donor = require('../models/Donor');
const RecipientOrganization = require('../models/RecipientOrganization');
const Admin = require('../models/Admin');
const FoodDonation = require('../models/FoodDonation');
const DonationRequest = require('../models/DonationRequest');
const PickupSchedule = require('../models/PickupSchedule');
const DonationHistory = require('../models/DonationHistory');
const Complaint = require('../models/Complaint');
const Notification = require('../models/Notification');
const { sendNotification } = require('../utils/notificationUtils');

// @desc    Get admin dashboard stats
// @route   GET /api/admin/stats
// @access  Private/Admin
exports.getStats = async (req, res, next) => {
  try {
    const stats = await Promise.all([
      User.countDocuments({ role: 'donor' }),
      User.countDocuments({ role: 'recipient' }),
      User.countDocuments({ role: 'admin' }),
      User.countDocuments(),
      RecipientOrganization.countDocuments({ isVerified: true }),
      RecipientOrganization.countDocuments({ isVerified: false }),
      FoodDonation.countDocuments(),
      FoodDonation.countDocuments({ status: 'Completed' }),
      DonationHistory.countDocuments(),
      Complaint.countDocuments({ status: 'pending' })
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalDonors: stats[0],
        totalRecipients: stats[1],
        totalAdmins: stats[2],
        totalUsers: stats[3],
        verifiedOrganizations: stats[4],
        pendingVerifications: stats[5],
        totalDonations: stats[6],
        completedDonations: stats[7],
        totalRedistributed: stats[8],
        pendingComplaints: stats[9]
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all donors
// @route   GET /api/admin/donors
// @access  Private/Admin
exports.getAllDonors = async (req, res, next) => {
  try {
    const donors = await Donor.find()
      .populate('user', 'email isVerified createdAt')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: donors.length,
      data: donors
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all recipient organizations
// @route   GET /api/admin/organizations
// @access  Private/Admin
exports.getAllOrganizations = async (req, res, next) => {
  try {
    const { verified } = req.query;

    let query = {};
    if (verified !== undefined) {
      query.isVerified = verified === 'true';
    }

    const organizations = await RecipientOrganization.find(query)
      .populate('user', 'email isVerified createdAt')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: organizations.length,
      data: organizations
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify organization
// @route   PUT /api/admin/organizations/:id/verify
// @access  Private/Admin
exports.verifyOrganization = async (req, res, next) => {
  try {
    const organization = await RecipientOrganization.findById(req.params.id);
    if (!organization) {
      return res.status(404).json({
        success: false,
        message: 'Organization not found'
      });
    }

    if (organization.isVerified) {
      return res.status(400).json({
        success: false,
        message: 'Organization is already verified'
      });
    }

    organization.isVerified = true;
    organization.verifiedBy = req.user.id;
    organization.verifiedAt = new Date();
    await organization.save();

    // Update user verification status
    await User.findByIdAndUpdate(organization.user, { isVerified: true });

    // Create notification
    await sendNotification({
      recipient: organization.user,
      recipientModel: 'User',
      title: 'Organization Verified',
      message: 'Your organization has been successfully verified. You can now request food donations.',
      type: 'success'
    });

    res.status(200).json({
      success: true,
      data: organization
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reject organization verification
// @route   PUT /api/admin/organizations/:id/reject
// @access  Private/Admin
exports.rejectOrganization = async (req, res, next) => {
  try {
    const organization = await RecipientOrganization.findById(req.params.id);
    if (!organization) {
      return res.status(404).json({
        success: false,
        message: 'Organization not found'
      });
    }

    organization.isVerified = false;
    await organization.save();

    // Update user verification status
    await User.findByIdAndUpdate(organization.user, { isVerified: false });

    // Create notification
    await sendNotification({
      recipient: organization.user,
      recipientModel: 'User',
      title: 'Organization Verification Rejected',
      message: `Your organization verification was rejected. Reason: ${req.body.reason || 'No reason provided'}`,
      type: 'warning'
    });

    res.status(200).json({
      success: true,
      data: organization
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove expired donations
// @route   DELETE /api/admin/donations/expire
// @access  Private/Admin
exports.removeExpiredDonations = async (req, res, next) => {
  try {
    const now = new Date();
    const expiredDonations = await FoodDonation.find({
      expiryDate: { $lt: now },
      status: { $ne: 'Completed' }
    });

    // Update status to Expired
    await FoodDonation.updateMany(
      { expiryDate: { $lt: now }, status: { $ne: 'Completed' } },
      { status: 'Expired' }
    );

    res.status(200).json({
      success: true,
      message: `${expiredDonations.length} expired donations marked as expired`,
      count: expiredDonations.length
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove donation
// @route   DELETE /api/admin/donations/:id
// @access  Private/Admin
exports.removeDonation = async (req, res, next) => {
  try {
    const donation = await FoodDonation.findById(req.params.id);
    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found'
      });
    }

    // Delete related requests
    await DonationRequest.deleteMany({ request: donation._id });

    // Delete related pickup schedules
    await PickupSchedule.deleteMany({ donation: donation._id });

    // Delete related donation history
    await DonationHistory.deleteMany({ donation: donation._id });

    await donation.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Donation removed successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all donations (admin view)
// @route   GET /api/admin/donations
// @access  Private/Admin
exports.getAllDonations = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 50 } = req.query;

    let query = {};
    if (status) {
      query.status = status;
    }

    const skip = (page - 1) * limit;

    const donations = await FoodDonation.find(query)
      .populate('donor', 'name organization')
      .populate('category', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await FoodDonation.countDocuments(query);

    res.status(200).json({
      success: true,
      count: donations.length,
      total,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit))
      },
      data: donations
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all complaints
// @route   GET /api/admin/complaints
// @access  Private/Admin
exports.getAllComplaints = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 50 } = req.query;

    let query = {};
    if (status) {
      query.status = status;
    }

    const skip = (page - 1) * limit;

    const complaints = await Complaint.find(query)
      .populate('reporter', 'name email')
      .populate('reported', 'organizationName foodName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Complaint.countDocuments(query);

    res.status(200).json({
      success: true,
      count: complaints.length,
      total,
      data: complaints
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update complaint status
// @route   PUT /api/admin/complaints/:id
// @access  Private/Admin
exports.updateComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    complaint.status = req.body.status || complaint.status;
    complaint.adminNotes = req.body.notes || complaint.adminNotes;
    complaint.resolvedBy = req.user.id;
    complaint.resolvedAt = new Date();

    await complaint.save();

    // Create notification for reporter
    await sendNotification({
      recipient: complaint.reporter,
      recipientModel: complaint.reporterModel,
      title: 'Complaint Resolved',
      message: `Your complaint has been ${complaint.status}. ${complaint.adminNotes || ''}`,
      type: complaint.status === 'resolved' ? 'success' : 'warning'
    });

    res.status(200).json({
      success: true,
      data: complaint
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get donation reports
// @route   GET /api/admin/reports/donations
// @access  Private/Admin
exports.getDonationReports = async (req, res, next) => {
  try {
    const { startDate, endDate, groupBy = 'month' } = req.query;

    const dateFilter = {};
    if (startDate || endDate) {
      dateFilter.createdAt = {};
      if (startDate) dateFilter.createdAt.$gte = new Date(startDate);
      if (endDate) dateFilter.createdAt.$lte = new Date(endDate);
    }

    const donations = await DonationHistory.find(dateFilter)
      .sort({ donatedAt: -1 });

    // Group statistics
    const stats = await DonationHistory.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: null,
          totalDonations: { $sum: 1 },
          totalQuantity: { $sum: '$quantityTransferred' },
          avgQuantity: { $avg: '$quantityTransferred' },
          lastDonation: { $max: '$donatedAt' }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        donations,
        stats: stats[0] || {}
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get monthly statistics
// @route   GET /api/admin/reports/monthly
// @access  Private/Admin
exports.getMonthlyStats = async (req, res, next) => {
  try {
    const { year = new Date().getFullYear() } = req.query;

    const startOfMonth = new Date(`${year}-01-01`);
    const endOfMonth = new Date(`${year}-12-31`);

    const monthlyStats = await DonationHistory.aggregate([
      {
        $match: {
          createdAt: { $gte: startOfMonth, $lte: endOfMonth }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$donatedAt' } },
          donations: { $sum: 1 },
          quantity: { $sum: '$quantityTransferred' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.status(200).json({
      success: true,
      data: monthlyStats
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get yearly statistics
// @route   GET /api/admin/reports/yearly
// @access  Private/Admin
exports.getYearlyStats = async (req, res, next) => {
  try {
    const yearlyStats = await DonationHistory.aggregate([
      {
        $group: {
          _id: { $year: '$donatedAt' },
          donations: { $sum: 1 },
          quantity: { $sum: '$quantityTransferred' }
        }
      },
      { $sort: { _id: -1 } }
    ]);

    res.status(200).json({
      success: true,
      data: yearlyStats
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Delete related profile
    if (user.role === 'donor') {
      await Donor.deleteOne({ user: user._id });
      await FoodDonation.deleteMany({ donor: { $in: await Donor.find({ user: user._id }).select('_id') } });
    } else if (user.role === 'recipient') {
      await RecipientOrganization.deleteOne({ user: user._id });
      await DonationRequest.deleteMany({ requester: { $in: await RecipientOrganization.find({ user: user._id }).select('_id') } });
    } else if (user.role === 'admin') {
      await Admin.deleteOne({ user: user._id });
    }

    await user.deleteOne();

    res.status(200).json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};