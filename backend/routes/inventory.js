const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const BloodInventory = require('../models/BloodInventory');
const { authenticateToken } = require('../middleware/auth');

// @route   GET api/inventory
// @desc    Get blood inventory with filters
// @access  Private
router.get('/', authenticateToken, async (req, res) => {
  try {
    const {
      bloodGroup,
      location,
      status,
      nearExpiry, // Get units that are near expiry (within 7 days)
      page = 1,
      limit = 10
    } = req.query;

    // Build filter object
    const filter = {};
    
    if (bloodGroup) filter.bloodGroup = bloodGroup;
    if (status) filter['units.status'] = status;

    // If location is provided, find inventory at that location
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

    // If nearExpiry is true, find units expiring within 7 days
    if (nearExpiry === 'true') {
      const sevenDaysFromNow = new Date();
      sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);
      
      filter['units.expiryDate'] = {
        $lte: sevenDaysFromNow,
        $gte: new Date()
      };
    }

    const inventory = await BloodInventory.find(filter)
      .populate('updatedBy', 'name email')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ lastUpdated: -1 });

    const total = await BloodInventory.countDocuments(filter);

    res.json({
      inventory,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/inventory/:bloodGroup
// @desc    Get specific blood group inventory
// @access  Private
router.get('/:bloodGroup', authenticateToken, async (req, res) => {
  try {
    const { bloodGroup } = req.params;

    const inventory = await BloodInventory.findOne({
      bloodGroup: bloodGroup.toUpperCase()
    });

    if (!inventory) {
      return res.status(404).json({ message: 'Inventory not found for this blood group' });
    }

    res.json(inventory);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/inventory/add
// @desc    Add blood units to inventory
// @access  Private (Hospital/Admin)
router.post('/add', [
  authenticateToken,
  body('bloodGroup', 'Blood group is required').isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']),
  body('quantity', 'Quantity is required').isInt({ min: 1 }),
  body('units').isArray({ min: 1 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { bloodGroup, quantity, units, location } = req.body;

    // Validate units array
    for (const unit of units) {
      if (!unit.unitId || !unit.collectionDate || !unit.expiryDate) {
        return res.status(400).json({ message: 'Each unit must have unitId, collectionDate, and expiryDate' });
      }
    }

    // Try to find existing inventory for this blood group and location
    let inventory = await BloodInventory.findOne({
      bloodGroup: bloodGroup.toUpperCase(),
      'location.coordinates': location ? { $geoWithin: { $centerSphere: [location, 10/3963.2] } } : { $exists: true }
    });

    if (inventory) {
      // Update existing inventory
      inventory.quantity += quantity;
      
      // Add new units to the units array
      for (const unit of units) {
        inventory.units.push({
          unitId: unit.unitId,
          collectionDate: unit.collectionDate,
          expiryDate: unit.expiryDate,
          donorId: unit.donorId,
          notes: unit.notes
        });
      }
      
      inventory.updatedBy = req.user.id;
      await inventory.save();
    } else {
      // Create new inventory entry
      inventory = new BloodInventory({
        bloodGroup: bloodGroup.toUpperCase(),
        quantity: quantity,
        units: units.map(unit => ({
          unitId: unit.unitId,
          collectionDate: unit.collectionDate,
          expiryDate: unit.expiryDate,
          donorId: unit.donorId,
          notes: unit.notes
        })),
        location: location,
        updatedBy: req.user.id
      });
      
      await inventory.save();
    }

    res.status(201).json({
      message: `${quantity} units of ${bloodGroup} added to inventory`,
      inventory
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/inventory/remove
// @desc    Remove blood units from inventory (for usage or expiration)
// @access  Private (Hospital/Admin)
router.post('/remove', [
  authenticateToken,
  body('bloodGroup', 'Blood group is required').isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']),
  body('quantity', 'Quantity is required').isInt({ min: 1 }),
  body('reason', 'Reason for removal is required').isIn(['used', 'expired', 'contaminated'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { bloodGroup, quantity, reason, unitIds } = req.body;

    const inventory = await BloodInventory.findOne({
      bloodGroup: bloodGroup.toUpperCase()
    });

    if (!inventory) {
      return res.status(404).json({ message: 'Inventory not found for this blood group' });
    }

    if (inventory.quantity < quantity) {
      return res.status(400).json({ message: `Insufficient inventory. Available: ${inventory.quantity}, Requested: ${quantity}` });
    }

    // Update quantity
    inventory.quantity -= quantity;

    // Update unit statuses
    if (unitIds && unitIds.length > 0) {
      // Update specific units
      for (const unitId of unitIds) {
        const unit = inventory.units.find(u => u.unitId === unitId);
        if (unit) {
          unit.status = reason;
          if (reason === 'used') {
            unit.hospitalId = req.user.id; // Mark which hospital used it
          }
        }
      }
    } else {
      // If no specific units provided, remove oldest units first
      const availableUnits = inventory.units
        .filter(u => u.status === 'available')
        .sort((a, b) => new Date(a.collectionDate) - new Date(b.collectionDate))
        .slice(0, quantity);

      for (const unit of availableUnits) {
        unit.status = reason;
        if (reason === 'used') {
          unit.hospitalId = req.user.id; // Mark which hospital used it
        }
      }
    }

    inventory.updatedBy = req.user.id;
    await inventory.save();

    res.json({
      message: `${quantity} units of ${bloodGroup} removed from inventory due to ${reason}`,
      inventory
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/inventory/alerts
// @desc    Get inventory alerts (low stock, expiring soon)
// @access  Private
router.get('/alerts', authenticateToken, async (req, res) => {
  try {
    const alerts = [];

    // Find low stock alerts
    const lowStockInventories = await BloodInventory.find({
      $expr: { $lte: ['$quantity', '$minimumThreshold'] }
    });

    for (const inventory of lowStockInventories) {
      alerts.push({
        type: 'low_stock',
        bloodGroup: inventory.bloodGroup,
        currentQuantity: inventory.quantity,
        minimumThreshold: inventory.minimumThreshold,
        location: inventory.location
      });
    }

    // Find expiring soon alerts (within 7 days)
    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);

    const expiringUnits = await BloodInventory.find({
      'units.expiryDate': {
        $lte: sevenDaysFromNow,
        $gte: new Date()
      },
      'units.status': 'available'
    });

    for (const inventory of expiringUnits) {
      const expiring = inventory.units.filter(unit => 
        unit.expiryDate <= sevenDaysFromNow && 
        unit.expiryDate >= new Date() && 
        unit.status === 'available'
      );

      if (expiring.length > 0) {
        alerts.push({
          type: 'expiring_soon',
          bloodGroup: inventory.bloodGroup,
          expiringUnits: expiring.length,
          location: inventory.location
        });
      }
    }

    res.json({ alerts });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;