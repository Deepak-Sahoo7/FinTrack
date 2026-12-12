const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');

const {
  createGoal,
  getGoals,
  updateGoal,
  contributeToGoal,
  deleteGoal,
} = require('../controllers/savingsGoalController');

// All routes require authentication
router.use(protect);

// Create a new goal
router.post('/', createGoal);

// Get all goals
router.get('/', getGoals);

// Update a goal
router.put('/:id', updateGoal);

// Add savings contribution
router.patch('/:id/contribute', contributeToGoal);

// Delete a goal
router.delete('/:id', deleteGoal);

module.exports = router;