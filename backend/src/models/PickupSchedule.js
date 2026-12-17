const mongoose = require('mongoose');

const pickupScheduleSchema = new mongoose.Schema({
  donation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FoodDonation',
    required: true
  },
  request: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'DonationRequest',
    required: true
  },
  scheduledFor: {
    type: Date,
    required: true
  },
  donorConfirmed: {
    type: Boolean,
    default: false
  },
  recipientConfirmed: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['Scheduled', 'Confirmed', 'Completed', 'Cancelled', 'Rescheduled'],
    default: 'Scheduled'
  },
  notes: {
    type: String,
    trim: true
  },
  completedAt: {
    type: Date
  }
}, { timestamps: true });

module.exports = mongoose.model('PickupSchedule', pickupScheduleSchema);