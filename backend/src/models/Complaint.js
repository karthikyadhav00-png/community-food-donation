const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  reporter: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'reporterModel',
    required: true
  },
  reporterModel: {
    type: String,
    enum: ['User', 'Donor', 'RecipientOrganization', 'Admin'],
    required: true
  },
  reported: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'reportedModel',
    required: true
  },
  reportedModel: {
    type: String,
    enum: ['User', 'Donor', 'RecipientOrganization', 'FoodDonation', 'DonationRequest'],
    required: true
  },
  complaintType: {
    type: String,
    enum: ['food_quality', 'unsafe_food', 'no_show', 'rude_behavior', 'other'],
    required: true
  },
  subject: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  relatedDonation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FoodDonation'
  },
  status: {
    type: String,
    enum: ['pending', 'in_review', 'resolved', 'dismissed'],
    default: 'pending'
  },
  adminNotes: {
    type: String,
    trim: true
  },
  resolvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin'
  },
  resolvedAt: {
    type: Date
  }
}, { timestamps: true });

module.exports = mongoose.model('Complaint', complaintSchema);