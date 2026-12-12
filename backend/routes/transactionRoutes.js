const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');

const {
  addTransaction,
  getTransactions,
  updateTransaction,
  deleteTransaction,
} = require('../controllers/transactionController');

// All routes require login
router.use(protect);

// Add transaction
router.post('/', addTransaction);

// Get all transactions
router.get('/', getTransactions);

// Update transaction
router.put('/:id', updateTransaction);

// Delete transaction
router.delete('/:id', deleteTransaction);

module.exports = router;