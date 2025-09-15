const budgetModel = require("../models/budgetModel");
const transactionModel = require("../models/transactionModel");
const notificationModel = require("../models/notificationModel");
const moment = require("moment");

// Create or update budget
const createBudget = async (req, res) => {
  try {
    const { userid, wallet, amount, period, startDate, endDate, alertThreshold } = req.body;
    
    if (!userid || !wallet || !amount || !period) {
      return res.status(400).json({ 
        success: false, 
        message: "User ID, wallet, amount, and period are required" 
      });
    }

    // Check if budget already exists for this wallet and period
    const existingBudget = await budgetModel.findOne({
      userid,
      wallet,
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
      userid,
      wallet,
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
    if (!userid) return res.status(400).json({ success: false, message: "User ID is required" });

    const budgets = await budgetModel.find({ userid, isActive: true });
    
    // Calculate spent amounts for each budget
    const budgetsWithSpent = await Promise.all(
      budgets.map(async (budget) => {
        const spent = await transactionModel.aggregate([
          {
            $match: {
              userid,
              wallet: budget.wallet,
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

// Check budget alerts
const checkBudgetAlerts = async (req, res) => {
  try {
    const { userid } = req.body;
    if (!userid) return res.status(400).json({ success: false, message: "User ID is required" });

    const budgets = await budgetModel.find({ userid, isActive: true });
    const alerts = [];

    for (const budget of budgets) {
      const spent = await transactionModel.aggregate([
        {
          $match: {
            userid,
            wallet: budget.wallet,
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

      if (percentage >= budget.alertThreshold) {
        // Create notification
        const notification = new notificationModel({
          userid,
          type: 'budget_alert',
          title: `Budget Alert: ${budget.wallet}`,
          message: `You've spent ${percentage.toFixed(1)}% of your ${budget.wallet} budget ($${spentAmount.toFixed(2)} of $${budget.amount})`,
          data: { budgetId: budget._id, wallet: budget.wallet, spent: spentAmount, limit: budget.amount },
          priority: percentage >= 100 ? 'urgent' : 'high'
        });

        await notification.save();
        alerts.push(notification);
      }
    }

    res.status(200).json({ 
      success: true, 
      message: `Generated ${alerts.length} budget alerts`,
      data: alerts
    });
  } catch (error) {
    console.error("Check Budget Alerts Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  createBudget,
  getAllBudgets,
  deleteBudget,
  checkBudgetAlerts
};
