const mongoose = require('mongoose');

const bloodInventorySchema = new mongoose.Schema({
  bloodGroup: {
    type: String,
    required: true,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
  },
  quantity: {
    type: Number,
    required: true,
    min: 0
  },
  units: [{
    unitId: {
      type: String,
      required: true,
      unique: true
    },
    collectionDate: {
      type: Date,
      required: true
    },
    expiryDate: {
      type: Date,
      required: true
    },
    status: {
      type: String,
      enum: ['available', 'reserved', 'expired', 'used', 'contaminated'],
      default: 'available'
    },
    donorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Donor'
    },
    hospitalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'  // Hospital user
    },
    notes: String
  }],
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
  minimumThreshold: {
    type: Number,
    default: 10  // Minimum units to maintain
  },
  maximumCapacity: {
    type: Number,
    default: 1000  // Maximum units the facility can hold
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
});

// Update the lastUpdated field before saving
bloodInventorySchema.pre('save', function(next) {
  this.lastUpdated = Date.now();
  next();
});

// Index for efficient queries
bloodInventorySchema.index({ bloodGroup: 1, location: 1 });
bloodInventorySchema.index({ 'units.expiryDate': 1 });
bloodInventorySchema.index({ 'units.status': 1 });

module.exports = mongoose.model('BloodInventory', bloodInventorySchema);