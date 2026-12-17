const mongoose = require('mongoose');

const donationRequestSchema = new mongoose.Schema({
  request: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FoodDonation',
    required: true
  },
  requester: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'RecipientOrganization',
    required: true
  },
  requestedQuantity: {
    type: Number,
    required: true,
    min: 1
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected', 'Pickup Scheduled', 'Collected', 'Completed', 'Cancelled'],
    default: 'Pending'
  },
  requesterMessage: {
    type: String,
    trim: true
  },
  donorResponseMessage: {
    type: String,
    trim: true
  },
  pickupScheduledAt: {
    type: Date
  },
  pickupLocation: {
    type: String
  },
  collectedAt: {
    type: Date
  }
}, { timestamps: true });

// Ensure unique active request per donor
donationRequestSchema.index({ request: 1, status: 1 }, {
  partialFilterExpression: { status: { $in: ['Pending', 'Approved', 'Pickup Scheduled'] } }
});

module.exports = mongoose.model('DonationRequest', donationRequestSchema);