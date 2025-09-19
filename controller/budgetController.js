const budgetModel = require("../models/budgetModel");
const transactionModel = require("../models/transactionModel");
const notificationModel = require("../models/notificationModel");
const moment = require("moment");

// Create or update budget
const createBudget = async (req, res) => {
  try {
    console.log('Budget creation request body:', req.body);
    console.log('User from auth middleware:', req.user);

    const { userid, category, amount, period, startDate, endDate, alertThreshold } = req.body;

    // If userid is not provided in body, use it from auth middleware
    const userId = userid || req.user?.id || req.user?._id;

    if (!userId || !category || !amount || !period) {
      return res.status(400).json({
        success: false,
        message: `Missing required fields. Received: userid=${userId}, category=${category}, amount=${amount}, period=${period}`
      });
    }

    // Check if budget already exists for this category and period
    const existingBudget = await budgetModel.findOne({
      userid: userId,
      category,
      period,
      startDate: { $lte: new Date(endDate) },
      endDate: { $gte: new Date(startDate) }
    });

    if (existingBudget) {
      // Update existing budget
      const updatedBudget = await budgetModel.findByIdAndUpdate(
        existingBudget._id,
        {
          amount,
          startDate: new Date(startDate),
          endDate: new Date(endDate),
          alertThreshold: alertThreshold || 80
        },
        { new: true }
      );

      return res.status(200).json({
        success: true,
        message: "Budget updated successfully",
        data: updatedBudget
      });
    }

    // Create new budget
    const newBudget = new budgetModel({
      userid: userId,
      category,
      amount,
      period,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      alertThreshold: alertThreshold || 80
    });

    await newBudget.save();

    res.status(201).json({
      success: true,
      message: "Budget created successfully",
      data: newBudget
    });
  } catch (error) {
    console.error("Create Budget Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get all budgets for user
const getAllBudgets = async (req, res) => {
  try {
    const { userid } = req.body;
    const userId = userid || req.user?.id || req.user?._id;

    if (!userId) return res.status(400).json({ success: false, message: "User ID is required" });

    const budgets = await budgetModel.find({ userid: userId, isActive: true });
    
    // Calculate spent amounts for each budget
    const budgetsWithSpent = await Promise.all(
      budgets.map(async (budget) => {
        const spent = await transactionModel.aggregate([
          {
            $match: {
              userid: userId,
              category: budget.category,
              type: 'expense',
              date: {
                $gte: budget.startDate,
                $lte: budget.endDate
              }
            }
          },
          {
            $group: {
              _id: null,
              total: { $sum: '$amount' }
            }
          }
        ]);

        const spentAmount = spent.length > 0 ? spent[0].total : 0;
        const percentage = (spentAmount / budget.amount) * 100;

        return {
          ...budget.toObject(),
          spent: spentAmount,
          remaining: budget.amount - spentAmount,
          percentage: Math.round(percentage * 100) / 100,
          isOverBudget: spentAmount > budget.amount,
          isNearLimit: percentage >= budget.alertThreshold
        };
      })
    );

    res.status(200).json({ success: true, data: budgetsWithSpent });
  } catch (error) {
    console.error("Get Budgets Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Delete budget
const deleteBudget = async (req, res) => {
  try {
    const { budgetId } = req.body;
    if (!budgetId) return res.status(400).json({ success: false, message: "Budget ID is required" });

    await budgetModel.findByIdAndUpdate(budgetId, { isActive: false });
    
    res.status(200).json({ success: true, message: "Budget deleted successfully" });
  } catch (error) {
    console.error("Delete Budget Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

const checkBudgetAlerts = async (req, res) => {
  // Notification functionality removed as per user request
  res.status(200).json({
    success: true,
    message: "Notification functionality has been disabled.",
    data: []
  });
};

module.exports = {
  createBudget,
  getAllBudgets,
  deleteBudget,
  checkBudgetAlerts
};
