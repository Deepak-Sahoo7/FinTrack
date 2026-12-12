const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');

const {
  getProfile,
  updateProfile,
} = require('../controllers/profileController');

// Authentication required
router.use(protect);

// Get Profile
router.get('/', getProfile);

// Update Profile
router.put('/', updateProfile);

module.exports = router;