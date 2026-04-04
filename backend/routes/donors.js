const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Donor = require('../models/Donor');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');

// @route   GET api/donors
// @desc    Get all donors with filters
// @access  Public
router.get('/', authenticateToken, async (req, res) => {
  try {
    const {
      bloodGroup,
      location,
      availability,
      page = 1,
      limit = 10
    } = req.query;

    // Build filter object
    const filter = { verificationStatus: 'verified', isAvailable: true };
    
    if (bloodGroup) filter['bloodGroup'] = bloodGroup;
    if (availability !== undefined) filter.isAvailable = availability === 'true';

    // If location is provided, find donors within a certain radius
    if (location) {
      const [lat, lng] = location.split(',').map(coord => parseFloat(coord));
      if (lat && lng) {
        Object.assign(filter, {
          'location.coordinates': {
            $near: {
              $geometry: {
                type: 'Point',
                coordinates: [lng, lat]
              },
              $maxDistance: 50000 // 50km radius
            }
          }
        });
      }
    }

    const donors = await Donor.find(filter)
      .populate('userId', 'name email location')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Donor.countDocuments(filter);

    res.json({
      donors,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/donors/my
// @desc    Get current donor profile
// @access  Private
router.get('/my', authenticateToken, async (req, res) => {
  try {
    const donor = await Donor.findOne({ userId: req.user.id })
      .populate('userId', 'name email location');

    if (!donor) {
      return res.status(404).json({ message: 'Donor profile not found' });
    }

    res.json(donor);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/donors
// @desc    Create or update donor profile
// @access  Private
router.post('/', [
  authenticateToken,
  body('bloodGroup', 'Blood group is required').isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']),
  body('medicalConditions').optional().isArray(),
  body('medications').optional().isArray(),
  body('allergies').optional().isArray()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      bloodGroup,
      medicalConditions,
      medications,
      allergies,
      contactPermission
    } = req.body;

    // Check if donor profile already exists
    let donor = await Donor.findOne({ userId: req.user.id });

    if (donor) {
      // Update existing donor profile
      donor = await Donor.findOneAndUpdate(
        { userId: req.user.id },
        {
          $set: {
            bloodGroup,
            medicalConditions: medicalConditions || donor.medicalConditions,
            medications: medications || donor.medications,
            allergies: allergies || donor.allergies,
            contactPermission: contactPermission !== undefined ? contactPermission : donor.contactPermission,
            updatedAt: Date.now()
          }
        },
        { new: true }
      );
    } else {
      // Create new donor profile
      donor = new Donor({
        userId: req.user.id,
        bloodGroup,
        medicalConditions: medicalConditions || [],
        medications: medications || [],
        allergies: allergies || [],
        contactPermission: contactPermission !== undefined ? contactPermission : true
      });

      await donor.save();
    }

    // Update user's blood group in their profile
    await User.findByIdAndUpdate(
      req.user.id,
      { 'profile.bloodGroup': bloodGroup },
      { new: true }
    );

    res.json(donor);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/donors/donation-complete
// @desc    Mark donation as complete and update donor status
// @access  Private
router.post('/donation-complete', authenticateToken, async (req, res) => {
  try {
    const { donationDate = new Date() } = req.body;

    const donor = await Donor.findOne({ userId: req.user.id });
    if (!donor) {
      return res.status(404).json({ message: 'Donor profile not found' });
    }

    // Calculate next eligible donation date (typically 56 days for whole blood)
    const nextEligibleDate = new Date(donationDate);
    nextEligibleDate.setDate(nextEligibleDate.getDate() + 56);

    // Update donor profile
    const updatedDonor = await Donor.findOneAndUpdate(
      { userId: req.user.id },
      {
        $set: {
          lastDonationDate: donationDate,
          nextEligibleDate: nextEligibleDate,
          isAvailable: false
        },
        $inc: { totalDonations: 1 }
      },
      { new: true }
    );

    // Update user profile as well
    await User.findByIdAndUpdate(
      req.user.id,
      {
        'profile.lastDonationDate': donationDate,
        'profile.totalDonations': updatedDonor.totalDonations
      },
      { new: true }
    );

    res.json({
      message: 'Donation record updated successfully',
      nextEligibleDate: updatedDonor.nextEligibleDate
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/donors/available
// @desc    Mark donor as available for donation
// @access  Private
router.post('/available', authenticateToken, async (req, res) => {
  try {
    const donor = await Donor.findOneAndUpdate(
      { userId: req.user.id },
      { isAvailable: true },
      { new: true }
    );

    if (!donor) {
      return res.status(404).json({ message: 'Donor profile not found' });
    }

    res.json({ message: 'Donor marked as available', donor });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;