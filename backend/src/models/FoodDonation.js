const mongoose = require('mongoose');

const foodDonationSchema = new mongoose.Schema({
  donationId: {
    type: String,
    unique: true
  },
  donor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Donor',
    required: true
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FoodCategory',
    required: true
  },
  foodName: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  unit: {
    type: String,
    enum: ['servings', 'kg', 'grams', 'pieces', 'boxes', 'other'],
    required: true
  },
  preparationDate: {
    type: Date,
    required: true
  },
  preparationTime: {
    type: String,
    required: true
  },
  expiryDate: {
    type: Date,
    required: true
  },
  bestBefore: {
    type: Date
  },
  pickupLocation: {
    address: {
      type: String,
      required: true
    },
    latitude: {
      type: Number
    },
    longitude: {
      type: Number
    }
  },
  availableFrom: {
    type: Date,
    required: true
  },
  availableTo: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['Available', 'Requested', 'Approved', 'Pickup Scheduled', 'Collected', 'Completed', 'Rejected', 'Expired', 'Cancelled'],
    default: 'Available'
  },
  images: [{
    type: String
  }],
  notes: {
    type: String,
    trim: true
  },
  totalRequests: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

// Generate unique donation ID
foodDonationSchema.pre('validate', function(next) {
  if (!this.donationId) {
    const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    this.donationId = `DON-${datePart}-${randomPart}`;
  }
  next();
});

// Check if donation is expired
foodDonationSchema.methods.isExpired = function() {
  return new Date() > this.expiryDate;
};

module.exports = mongoose.model('FoodDonation', foodDonationSchema);