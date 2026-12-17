const { validationResult } = require('express-validator');
const FoodDonation = require('../models/FoodDonation');
const FoodCategory = require('../models/FoodCategory');
const Donor = require('../models/Donor');
const DonationRequest = require('../models/DonationRequest');
const PickupSchedule = require('../models/PickupSchedule');
const DonationHistory = require('../models/DonationHistory');
const Notification = require('../models/Notification');
const { isExpired } = require('../utils/dateUtils');

// @desc    Create new food donation
// @route   POST /api/donations
// @access  Private/Donor
exports.createDonation = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const donor = await Donor.findOne({ user: req.user.id });
    if (!donor) {
      return res.status(404).json({
        success: false,
        message: 'Donor profile not found'
      });
    }

    const {
      category,
      foodName,
      description,
      quantity,
      unit,
      preparationDate,
      preparationTime,
      expiryDate,
      bestBefore,
      pickupLocation,
      availableFrom,
      availableTo,
      notes
    } = req.body;

    // Validate category exists
    const foodCategory = await FoodCategory.findById(category);
    if (!foodCategory) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category'
      });
    }

    // Check if donation period is valid
    const availableFromDate = new Date(availableFrom);
    const availableToDate = new Date(availableTo);
    const expiryDateObj = new Date(expiryDate);

    if (availableFromDate > availableToDate) {
      return res.status(400).json({
        success: false,
        message: 'Available from date must be before available to date'
      });
    }

    if (new Date() > expiryDateObj) {
      return res.status(400).json({
        success: false,
        message: 'Expiry date must be in the future'
      });
    }

    // Create donation
    const donation = new FoodDonation({
      donor: donor._id,
      category: foodCategory._id,
      foodName,
      description,
      quantity,
      unit,
      preparationDate,
      preparationTime,
      expiryDate,
      bestBefore,
      pickupLocation,
      availableFrom,
      availableTo,
      notes
    });

    await donation.save();

    // Populate category for response
    await donation.populate('category');

    res.status(201).json({
      success: true,
      data: donation
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all donations (with filters)
// @route   GET /api/donations
// @access  Public
exports.getDonations = async (req, res, next) => {
  try {
    const {
      category,
      location,
      lat,
      lng,
      status,
      availableAfter,
      availableBefore,
      page = 1,
      limit = 20
    } = req.query;

    let query = {};

    // Filter by status
    if (status) {
      query.status = status;
    } else {
      // Default: show only available donations
      query.status = 'Available';
    }

    // Filter by category
    if (category) {
      query.category = category;
    }

    // Filter by location (simple distance filter)
    if (lat && lng) {
      const pickupLocation = {
        latitude: { $gte: parseFloat(lat) - 0.01, $lte: parseFloat(lat) + 0.01 },
        longitude: { $gte: parseFloat(lng) - 0.01, $lte: parseFloat(lng) + 0.01 }
      };
      query['pickupLocation.latitude'] = { $exists: true };
      query['pickupLocation.longitude'] = { $exists: true };
    }

    // Check for expired donations
    query.expiryDate = { $gt: new Date() };

    // Date filters
    if (availableAfter) {
      query.availableFrom = { $gte: new Date(availableAfter) };
    }

    if (availableBefore) {
      query.availableTo = { $lte: new Date(availableBefore) };
    }

    const skip = (page - 1) * limit;

    const donations = await FoodDonation.find(query)
      .populate('donor', 'name organization')
      .populate('category', 'name icon')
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
        pages: Math.ceil(total / parseInt(limit)),
        limit: parseInt(limit)
      },
      data: donations
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single donation
// @route   GET /api/donations/:id
// @access  Public
exports.getDonation = async (req, res, next) => {
  try {
    const donation = await FoodDonation.findById(req.params.id)
      .populate('donor', 'name organization address')
      .populate('category', 'name icon description');

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found'
      });
    }

    res.status(200).json({
      success: true,
      data: donation
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update donation
// @route   PUT /api/donations/:id
// @access  Private/Donor
exports.updateDonation = async (req, res, next) => {
  try {
    const donor = await Donor.findOne({ user: req.user.id });
    if (!donor) {
      return res.status(404).json({
        success: false,
        message: 'Donor profile not found'
      });
    }

    let donation = await FoodDonation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found'
      });
    }

    // Check ownership
    if (donation.donor.toString() !== donor._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this donation'
      });
    }

    // Check if donation can be updated
    if (['Collected', 'Completed', 'Cancelled'].includes(donation.status)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot update completed or cancelled donation'
      });
    }

    donation = await FoodDonation.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    await donation.populate('category');

    res.status(200).json({
      success: true,
      data: donation
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete donation
// @route   DELETE /api/donations/:id
// @access  Private/Donor
exports.deleteDonation = async (req, res, next) => {
  try {
    const donor = await Donor.findOne({ user: req.user.id });
    if (!donor) {
      return res.status(404).json({
        success: false,
        message: 'Donor profile not found'
      });
    }

    let donation = await FoodDonation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found'
      });
    }

    // Check ownership
    if (donation.donor.toString() !== donor._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this donation'
      });
    }

    await donation.deleteOne();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get donor's donations
// @route   GET /api/donations/my-donations
// @access  Private/Donor
exports.getMyDonations = async (req, res, next) => {
  try {
    const donor = await Donor.findOne({ user: req.user.id });
    if (!donor) {
      return res.status(404).json({
        success: false,
        message: 'Donor profile not found'
      });
    }

    const donations = await FoodDonation.find({ donor: donor._id })
      .populate('category', 'name icon')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: donations.length,
      data: donations
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get donation statistics
// @route   GET /api/donations/stats
// @access  Private/Admin
exports.getDonationStats = async (req, res, next) => {
  try {
    const stats = await FoodDonation.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalQuantity: { $sum: '$quantity' }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get donor's donation history
// @route   GET /api/donations/history
// @access  Private/Donor
exports.getDonationHistory = async (req, res, next) => {
  try {
    const donor = await Donor.findOne({ user: req.user.id });
    if (!donor) {
      return res.status(404).json({
        success: false,
        message: 'Donor profile not found'
      });
    }

    const history = await DonationHistory.find({ donor: donor._id })
      .populate('donation', 'foodName category quantity unit pickupLocation availableFrom availableTo')
      .populate('recipient', 'organizationName')
      .sort({ donatedAt: -1 });

    res.status(200).json({
      success: true,
      count: history.length,
      data: history
    });
  } catch (error) {
    next(error);
  }
};