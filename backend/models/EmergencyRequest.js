const mongoose = require('mongoose');

const emergencyRequestSchema = new mongoose.Schema({
  patientName: {
    type: String,
    required: true
  },
  hospitalId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Hospital user
    required: true
  },
  bloodGroup: {
    type: String,
    required: true,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
  },
  requiredUnits: {
    type: Number,
    required: true,
    min: 1
  },
  urgency: {
    type: String,
    enum: ['critical', 'high', 'medium', 'low'],
    default: 'medium'
  },
  requiredBy: {
    type: Date,
    required: true
  },
  location: {
    type: {
      type: String,
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      index: '2dsphere'
    },
    address: String,
    city: String,
    state: String,
    country: String,
    postalCode: String
  },
  reason: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'fulfilled', 'cancelled'],
    default: 'pending'
  },
  matchedDonors: [{
    donorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Donor'
    },
    matchedAt: Date,
    contacted: {
      type: Boolean,
      default: false
    },
    responded: {
      type: Boolean,
      default: false
    },
    confirmed: {
      type: Boolean,
      default: false
    }
  }],
  notificationsSent: [{
    donorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Donor'
    },
    sentAt: Date,
    method: String // 'email', 'sms', 'push'
  }],
  fulfilledBy: [{
    donorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Donor'
    },
    fulfilledAt: Date,
    unitsProvided: Number
  }],
  notes: String,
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
emergencyRequestSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Index for efficient queries
emergencyRequestSchema.index({ status: 1, urgency: 1 });
emergencyRequestSchema.index({ bloodGroup: 1, location: '2dsphere' });
emergencyRequestSchema.index({ requiredBy: 1 });

module.exports = mongoose.model('EmergencyRequest', emergencyRequestSchema);