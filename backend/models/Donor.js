const mongoose = require('mongoose');

const donorSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  bloodGroup: {
    type: String,
    required: true,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
  },
  lastDonationDate: {
    type: Date
  },
  nextEligibleDate: {
    type: Date
  },
  totalDonations: {
    type: Number,
    default: 0
  },
  medicalConditions: [{
    condition: String,
    date: Date
  }],
  medications: [{
    name: String,
    dosage: String
  }],
  allergies: [String],
  verificationStatus: {
    type: String,
    enum: ['pending', 'verified', 'rejected'],
    default: 'pending'
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  verifiedAt: Date,
  isAvailable: {
    type: Boolean,
    default: true
  },
  availabilitySchedule: [{
    date: Date,
    available: Boolean
  }],
  contactPermission: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field before saving
donorSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Donor', donorSchema);