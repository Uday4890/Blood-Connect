const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const EmergencyRequest = require('../models/EmergencyRequest');
const Donor = require('../models/Donor');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');

// @route   GET api/emergency
// @desc    Get emergency requests with filters
// @access  Private
router.get('/', authenticateToken, async (req, res) => {
  try {
    const {
      status,
      bloodGroup,
      urgency,
      location,
      page = 1,
      limit = 10
    } = req.query;

    // Build filter object
    const filter = {};
    
    if (status) filter.status = status;
    if (bloodGroup) filter.bloodGroup = bloodGroup;
    if (urgency) filter.urgency = urgency;

    // If location is provided, find requests near that location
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

    const requests = await EmergencyRequest.find(filter)
      .populate('hospitalId', 'name email location')
      .populate('matchedDonors.donorId', 'userId')
      .populate('fulfilledBy.donorId', 'userId')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await EmergencyRequest.countDocuments(filter);

    res.json({
      requests,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/emergency
// @desc    Create an emergency request
// @access  Private (Hospital/Admin)
router.post('/', [
  authenticateToken,
  body('patientName', 'Patient name is required').not().isEmpty(),
  body('bloodGroup', 'Blood group is required').isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']),
  body('requiredUnits', 'Required units is required').isInt({ min: 1 }),
  body('requiredBy', 'Required by date is required').isISO8601(),
  body('reason', 'Reason is required').not().isEmpty(),
  body('urgency', 'Urgency level is required').isIn(['critical', 'high', 'medium', 'low'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      patientName,
      bloodGroup,
      requiredUnits,
      requiredBy,
      location,
      reason,
      urgency,
      notes
    } = req.body;

    // Check if the user is a hospital or admin
    const user = await User.findById(req.user.id);
    if (!['hospital', 'admin'].includes(user.role)) {
      return res.status(401).json({ message: 'Unauthorized: Only hospitals and admins can create emergency requests' });
    }

    const emergencyRequest = new EmergencyRequest({
      patientName,
      hospitalId: req.user.id,
      bloodGroup: bloodGroup.toUpperCase(),
      requiredUnits,
      requiredBy: new Date(requiredBy),
      location,
      reason,
      urgency,
      notes
    });

    await emergencyRequest.save();

    // Find and match nearby donors with the required blood group
    await matchDonorsToRequest(emergencyRequest._id);

    // Populate and return the created request
    const populatedRequest = await EmergencyRequest.findById(emergencyRequest._id)
      .populate('hospitalId', 'name email location');

    res.status(201).json(populatedRequest);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// @route   PUT api/emergency/:id
// @desc    Update an emergency request
// @access  Private (Hospital/Admin who created it)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    const request = await EmergencyRequest.findById(id);
    if (!request) {
      return res.status(404).json({ message: 'Emergency request not found' });
    }

    // Check if the user is authorized to update this request
    if (request.hospitalId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    // Update the request
    if (status) request.status = status;
    if (notes) request.notes = notes;

    await request.save();

    res.json(request);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/emergency/nearby/:id
// @desc    Find nearby donors for an emergency request
// @access  Private
router.get('/nearby/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const request = await EmergencyRequest.findById(id)
      .populate('hospitalId', 'location');
    
    if (!request) {
      return res.status(404).json({ message: 'Emergency request not found' });
    }

    // Find donors with the required blood group near the hospital location
    const nearbyDonors = await Donor.find({
      bloodGroup: request.bloodGroup,
      verificationStatus: 'verified',
      isAvailable: true,
      'userId.location.coordinates': {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: request.hospitalId.location.coordinates
          },
          $maxDistance: 50000 // 50km radius
        }
      }
    }).populate('userId', 'name email location');

    res.json({ donors: nearbyDonors, count: nearbyDonors.length });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/emergency/match/:id
// @desc    Match donors to an emergency request
// @access  Private
router.post('/match/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { radius = 50 } = req.body; // radius in km

    const request = await EmergencyRequest.findById(id);
    if (!request) {
      return res.status(404).json({ message: 'Emergency request not found' });
    }

    // Find donors with the required blood group near the request location
    const donors = await Donor.find({
      bloodGroup: request.bloodGroup,
      verificationStatus: 'verified',
      isAvailable: true,
      'userId.location.coordinates': {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: request.location.coordinates
          },
          $maxDistance: radius * 1000 // Convert km to meters
        }
      }
    });

    // Update the request with matched donors
    for (const donor of donors) {
      const existingMatch = request.matchedDonors.find(
        match => match.donorId.toString() === donor._id.toString()
      );
      
      if (!existingMatch) {
        request.matchedDonors.push({
          donorId: donor._id,
          matchedAt: new Date()
        });
      }
    }

    await request.save();

    res.json({ 
      message: `${donors.length} donors matched to the emergency request`,
      matchedDonors: donors
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/emergency/notify/:id
// @desc    Send notifications to matched donors
// @access  Private (Hospital/Admin)
router.post('/notify/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const request = await EmergencyRequest.findById(id);
    if (!request) {
      return res.status(404).json({ message: 'Emergency request not found' });
    }

    // Check authorization
    const user = await User.findById(req.user.id);
    if (request.hospitalId.toString() !== req.user.id && user.role !== 'admin') {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    // For each matched donor that hasn't been contacted yet, send notification
    for (const match of request.matchedDonors) {
      if (!match.contacted) {
        // In a real implementation, this would send actual notifications via email/SMS
        // For now, we'll just mark as contacted
        match.contacted = true;
        match.responded = false;
        
        // Add to notifications sent array
        request.notificationsSent.push({
          donorId: match.donorId,
          sentAt: new Date(),
          method: 'push' // Could be 'email', 'sms', 'push'
        });
      }
    }

    await request.save();

    res.json({ 
      message: `Notifications sent to ${request.matchedDonors.filter(m => m.contacted).length} donors` 
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Helper function to match donors to request
async function matchDonorsToRequest(requestId) {
  const request = await EmergencyRequest.findById(requestId);
  if (!request) return;

  // Find donors with the required blood group near the request location
  const donors = await Donor.find({
    bloodGroup: request.bloodGroup,
    verificationStatus: 'verified',
    isAvailable: true,
    'userId.location.coordinates': {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: request.location.coordinates
        },
        $maxDistance: 50000 // 50km radius
      }
    }
  });

  // Add matched donors to the request
  for (const donor of donors) {
    const existingMatch = request.matchedDonors.find(
      match => match.donorId.toString() === donor._id.toString()
    );
    
    if (!existingMatch) {
      request.matchedDonors.push({
        donorId: donor._id,
        matchedAt: new Date()
      });
    }
  }

  await request.save();
}

module.exports = router;