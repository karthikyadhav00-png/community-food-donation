const mongoose = require('mongoose');

const donorSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  organization: {
    type: String,
    trim: true
  },
  address: {
    type: String
  },
  profileImage: {
    type: String,
    default: null
  }
}, { timestamps: true });

module.exports = mongoose.model('Donor', donorSchema);