const mongoose = require('mongoose');

const donationHistorySchema = new mongoose.Schema({
  donation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FoodDonation',
    required: true
  },
  request: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'DonationRequest'
  },
  pickup: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PickupSchedule'
  },
  donor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Donor',
    required: true
  },
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'RecipientOrganization',
    required: true
  },
  quantityTransferred: {
    type: Number,
    required: true
  },
  unit: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['completed', 'cancelled'],
    default: 'completed'
  },
  donatedAt: {
    type: Date,
    required: true
  },
  collectedAt: {
    type: Date,
    required: true
  },
  donationId: {
    type: String,
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('DonationHistory', donationHistorySchema);