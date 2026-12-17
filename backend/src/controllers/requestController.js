const { validationResult } = require('express-validator');
const FoodDonation = require('../models/FoodDonation');
const DonationRequest = require('../models/DonationRequest');
const RecipientOrganization = require('../models/RecipientOrganization');
const Donor = require('../models/Donor');
const PickupSchedule = require('../models/PickupSchedule');
const DonationHistory = require('../models/DonationHistory');
const Notification = require('../models/Notification');
const { sendNotification } = require('../utils/notificationUtils');

// @desc    Request a food donation
// @route   POST /api/requests
// @access  Private/Recipient
exports.createRequest = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const recipientOrg = await RecipientOrganization.findOne({ user: req.user.id });
    if (!recipientOrg) {
      return res.status(404).json({
        success: false,
        message: 'Recipient organization not found'
      });
    }

    const { donation, requestedQuantity, requesterMessage } = req.body;

    // Check if donation exists and has available slots
    const foodDonation = await FoodDonation.findById(donation);
    if (!foodDonation) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found'
      });
    }

    // Check if donation is available
    if (foodDonation.status !== 'Available') {
      return res.status(400).json({
        success: false,
        message: 'Donation is not available for request'
      });
    }

    // Check if requested quantity is valid
    if (requestedQuantity > foodDonation.quantity) {
      return res.status(400).json({
        success: false,
        message: 'Requested quantity exceeds available quantity'
      });
    }

    // Check for existing active request
    const existingRequest = await DonationRequest.findOne({
      request: donation,
      status: { $in: ['Pending', 'Approved', 'Pickup Scheduled'] }
    });

    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: 'An active request already exists for this donation'
      });
    }

    // Create request
    const donationRequest = new DonationRequest({
      request: donation,
      requester: recipientOrg._id,
      requestedQuantity,
      requesterMessage
    });

    await donationRequest.save();

    // Update donation status
    foodDonation.status = 'Requested';
    foodDonation.totalRequests += 1;
    await foodDonation.save();

    // Create notification for donor
    await sendNotification({
      recipient: foodDonation.donor,
      recipientModel: 'Donor',
      title: 'New Donation Request',
      message: `${recipientOrg.organizationName} requested ${requestedQuantity} ${foodDonation.unit} of ${foodDonation.foodName}`,
      type: 'donation_request',
      relatedItem: donation,
      relatedItemModel: 'FoodDonation'
    });

    // Populate recipient for response
    await donationRequest.populate('request', 'foodName category status');
    await donationRequest.populate('requester', 'organizationName');

    res.status(201).json({
      success: true,
      data: donationRequest
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get donor's received requests
// @route   GET /api/requests/received
// @access  Private/Donor
exports.getReceivedRequests = async (req, res, next) => {
  try {
    const donor = await Donor.findOne({ user: req.user.id });
    if (!donor) {
      return res.status(404).json({
        success: false,
        message: 'Donor profile not found'
      });
    }

    // Get donations by this donor
    const donationIds = await FoodDonation.find({ donor: donor._id }).select('_id');

    const requests = await DonationRequest.find({ request: { $in: donationIds } })
      .populate('request', 'foodName category pickupLocation availableFrom availableTo quantity unit status')
      .populate('requester', 'organizationName')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: requests.length,
      data: requests
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get recipient's sent requests
// @route   GET /api/requests/my-requests
// @access  Private/Recipient
exports.getMyRequests = async (req, res, next) => {
  try {
    const recipientOrg = await RecipientOrganization.findOne({ user: req.user.id });
    if (!recipientOrg) {
      return res.status(404).json({
        success: false,
        message: 'Recipient organization not found'
      });
    }

    const requests = await DonationRequest.find({ requester: recipientOrg._id })
      .populate('request', 'foodName category pickupLocation availableFrom availableTo quantity unit status')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: requests.length,
      data: requests
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve a donation request
// @route   PUT /api/requests/:id/approve
// @access  Private/Donor
exports.approveRequest = async (req, res, next) => {
  try {
    const donor = await Donor.findOne({ user: req.user.id });
    if (!donor) {
      return res.status(404).json({
        success: false,
        message: 'Donor profile not found'
      });
    }

    const donationRequest = await DonationRequest.findById(req.params.id);
    if (!donationRequest) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    // Check ownership
    const donation = await FoodDonation.findById(donationRequest.request);
    if (donation.donor.toString() !== donor._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to approve this request'
      });
    }

    // Check if already approved or rejected
    if (!['Pending'].includes(donationRequest.status)) {
      return res.status(400).json({
        success: false,
        message: 'Request can only be approved when pending'
      });
    }

    // Update request status
    donationRequest.status = 'Approved';
    donationRequest.donorResponseMessage = req.body.message || '';
    await donationRequest.save();

    // Update donation status
    donation.status = 'Approved';
    await donation.save();

    // Create notification for recipient
    await sendNotification({
      recipient: donationRequest.requester,
      recipientModel: 'RecipientOrganization',
      title: 'Donation Request Approved',
      message: `Your request for ${donation.foodName} has been approved by the donor`,
      type: 'success',
      relatedItem: donation._id,
      relatedItemModel: 'FoodDonation'
    });

    await donationRequest.populate('requester', 'organizationName');
    await donationRequest.populate('request', 'foodName category');

    res.status(200).json({
      success: true,
      data: donationRequest
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reject a donation request
// @route   PUT /api/requests/:id/reject
// @access  Private/Donor
exports.rejectRequest = async (req, res, next) => {
  try {
    const donor = await Donor.findOne({ user: req.user.id });
    if (!donor) {
      return res.status(404).json({
        success: false,
        message: 'Donor profile not found'
      });
    }

    const donationRequest = await DonationRequest.findById(req.params.id);
    if (!donationRequest) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    // Check ownership
    const donation = await FoodDonation.findById(donationRequest.request);
    if (donation.donor.toString() !== donor._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to reject this request'
      });
    }

    // Update request status
    donationRequest.status = 'Rejected';
    donationRequest.donorResponseMessage = req.body.message || 'Request rejected';
    await donationRequest.save();

    // Reset donation status if no other pending requests
    const pendingRequests = await DonationRequest.countDocuments({
      request: donation._id,
      status: { $in: ['Pending', 'Approved', 'Pickup Scheduled'] }
    });

    if (pendingRequests === 0) {
      donation.status = 'Available';
    }
    await donation.save();

    // Create notification for recipient
    await sendNotification({
      recipient: donationRequest.requester,
      recipientModel: 'RecipientOrganization',
      title: 'Donation Request Rejected',
      message: `Your request for ${donation.foodName} has been rejected`,
      type: 'warning',
      relatedItem: donation._id,
      relatedItemModel: 'FoodDonation'
    });

    res.status(200).json({
      success: true,
      data: donationRequest
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Schedule pickup
// @route   POST /api/requests/:id/schedule-pickup
// @access  Private/Recipient
exports.schedulePickup = async (req, res, next) => {
  try {
    const recipientOrg = await RecipientOrganization.findOne({ user: req.user.id });
    if (!recipientOrg) {
      return res.status(404).json({
        success: false,
        message: 'Recipient organization not found'
      });
    }

    const donationRequest = await DonationRequest.findById(req.params.id);
    if (!donationRequest) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    // Check if user is the requester
    if (donationRequest.requester.toString() !== recipientOrg._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to schedule pickup for this request'
      });
    }

    // Check if request is approved
    if (!['Approved'].includes(donationRequest.status)) {
      return res.status(400).json({
        success: false,
        message: 'Request must be approved before scheduling pickup'
      });
    }

    const { scheduledFor, pickupLocation } = req.body;

    // Create pickup schedule
    const pickupSchedule = new PickupSchedule({
      donation: donationRequest.request,
      request: donationRequest._id,
      scheduledFor,
      pickupLocation
    });

    await pickupSchedule.save();

    // Update request status
    donationRequest.status = 'Pickup Scheduled';
    donationRequest.pickupScheduledAt = scheduledFor;
    donationRequest.pickupLocation = pickupLocation;
    await donationRequest.save();

    // Get donor for notification
    const donation = await FoodDonation.findById(donationRequest.request);
    await donation.populate('donor');

    // Create notification for donor
    await sendNotification({
      recipient: donation.donor._id,
      recipientModel: 'Donor',
      title: 'Pickup Scheduled',
      message: `Pickup scheduled for ${new Date(scheduledFor).toLocaleString()}. Please be ready to hand over the food.`,
      type: 'pickup_scheduled',
      relatedItem: donationRequest._id,
      relatedItemModel: 'DonationRequest'
    });

    await pickupSchedule.populate('donation', 'foodName category');

    res.status(201).json({
      success: true,
      data: pickupSchedule
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get request status
// @route   GET /api/requests/:id
// @access  Private
exports.getRequest = async (req, res, next) => {
  try {
    const request = await DonationRequest.findById(req.params.id)
      .populate('request', 'foodName category pickupLocation availableFrom availableTo quantity unit status')
      .populate('requester', 'organizationName');

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    res.status(200).json({
      success: true,
      data: request
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel request
// @route   DELETE /api/requests/:id
// @access  Private/Recipient or Donor
exports.cancelRequest = async (req, res, next) => {
  try {
    const donationRequest = await DonationRequest.findById(req.params.id);
    if (!donationRequest) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    // Check if user is donor or recipient
    const isDonor = req.user.role === 'donor';
    const isRecipient = donationRequest.requester.toString() === req.user.id;

    if (!isDonor && !isRecipient) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this request'
      });
    }

    // Delete pickup schedule if exists
    await PickupSchedule.deleteMany({ request: donationRequest._id });

    // Update donation status if needed
    const donation = await FoodDonation.findById(donationRequest.request);
    if (donation) {
      donation.status = 'Available';
      await donation.save();
    }

    await donationRequest.deleteOne();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    next(error);
  }
};