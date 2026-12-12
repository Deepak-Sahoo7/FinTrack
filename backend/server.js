const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const savingsGoalRoutes = require('./routes/savingsGoalRoutes');
const userRoutes = require('./routes/userRoutes');
const profileRoutes = require('./routes/profileRoutes');
const protect = require('./middleware/authMiddleware');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connect MongoDB
connectDB();

// Main Route
app.get('/', (req, res) => {
  res.send('Personal Finance Tracker Backend is Running!');
});

// Health Check API
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Backend API is working successfully!',
  });
});

// Authentication Routes
app.use('/api/auth', authRoutes);

// Transaction Routes
app.use('/api/transactions', transactionRoutes);

// Savings Goal Routes
app.use('/api/savings-goals', savingsGoalRoutes);

// User Profile Routes
app.use('/api/users', userRoutes);
app.use('/api/profile', profileRoutes);

// Protected API Test
app.get('/api/protected', protect, (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Protected route accessed successfully!',
    user: req.user,
  });
});

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});