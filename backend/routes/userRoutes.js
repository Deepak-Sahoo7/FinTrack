const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');

const {
  getProfile,
  updateProfile,
  changePassword,
} = require('../controllers/userController');

// All routes require authentication
router.use(protect);

// Get user profile
router.get('/profile', getProfile);

// Update user profile
router.put('/profile', updateProfile);

// Change password
router.put('/change-password', changePassword);

module.exports = router;