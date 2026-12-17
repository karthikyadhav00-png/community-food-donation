const mongoose = require('mongoose');

const foodSafetyCheckSchema = new mongoose.Schema({
  donation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FoodDonation',
    required: true
  },
  checkedBy: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'checkerModel',
    required: true
  },
  checkerModel: {
    type: String,
    enum: ['Admin', 'Donor'],
    required: true
  },
  preparationMethod: {
    type: String,
    trim: true
  },
  storageConditions: {
    type: String,
    trim: true
  },
  temperature: {
    type: String
  },
  isHazardous: {
    type: Boolean,
    default: false
  },
  isSafeToRedistribute: {
    type: Boolean,
    default: true
  },
  safetyNotes: {
    type: String,
    trim: true
  },
  checkedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

module.exports = mongoose.model('FoodSafetyCheck', foodSafetyCheckSchema);