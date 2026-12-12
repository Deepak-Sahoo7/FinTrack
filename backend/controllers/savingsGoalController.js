const SavingsGoal = require('../models/SavingsGoal');

// Create a new savings goal
const createGoal = async (req, res) => {
  try {
    const { goalName, targetAmount, deadline } = req.body;

    if (!goalName || !targetAmount || Number(targetAmount) <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid goal name and target amount are required.',
      });
    }

    const goal = await SavingsGoal.create({
      userId: req.user.id,
      goalName,
      targetAmount,
      deadline: deadline || undefined,
    });

    res.status(201).json({
      success: true,
      message: 'Savings goal created successfully.',
      goal,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all savings goals
const getGoals = async (req, res) => {
  try {
    const goals = await SavingsGoal.find({
      userId: req.user.id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: goals.length,
      goals,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update a savings goal
const updateGoal = async (req, res) => {
  try {
    const { goalName, targetAmount, deadline } = req.body;

    const goal = await SavingsGoal.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Savings goal not found.',
      });
    }

    if (goalName !== undefined) goal.goalName = goalName;

    if (targetAmount !== undefined) {
      if (Number(targetAmount) <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Target amount must be greater than zero.',
        });
      }

      goal.targetAmount = targetAmount;
    }

    if (deadline !== undefined) {
      goal.deadline = deadline || undefined;
    }

    await goal.save();

    res.status(200).json({
      success: true,
      message: 'Savings goal updated successfully.',
      goal,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Add money to a savings goal
const contributeToGoal = async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Enter a valid contribution amount.',
      });
    }

    const goal = await SavingsGoal.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Savings goal not found.',
      });
    }

    if (goal.savedAmount + Number(amount) > goal.targetAmount) {
      return res.status(400).json({
        success: false,
        message: 'Contribution exceeds the remaining target amount.',
      });
    }

    goal.savedAmount += Number(amount);
    await goal.save();

    res.status(200).json({
      success: true,
      message: 'Savings contribution added successfully.',
      goal,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete a savings goal
const deleteGoal = async (req, res) => {
  try {
    const goal = await SavingsGoal.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Savings goal not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Savings goal deleted successfully.',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createGoal,
  getGoals,
  updateGoal,
  contributeToGoal,
  deleteGoal,
};