const goalModel = require("../models/goalModel");

// Get all goals for a user
const getGoals = async (req, res) => {
  try {
    const { userid } = req.body;
    if (!userid) return res.status(400).json({ success: false, message: "User ID is required" });

    const goals = await goalModel.find({ userid });
    res.status(200).json({ success: true, data: goals });
  } catch (error) {
    console.error("Get Goals Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Save a new goal
const saveGoal = async (req, res) => {
  try {
    const { userid, ...goalData } = req.body;
    if (!userid) return res.status(400).json({ success: false, message: "User ID is required" });

    const newGoal = new goalModel({
      ...goalData,
      userid,
      currentAmount: goalData.currentAmount || 0,
      status: 'active'
    });

    await newGoal.save();
    res.status(201).json({ 
      success: true, 
      message: "Goal created successfully",
      data: newGoal
    });
  } catch (error) {
    console.error("Save Goal Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Update a goal
const updateGoal = async (req, res) => {
  try {
    const { goalId, userid, ...updateData } = req.body;
    if (!goalId || !userid) {
      return res.status(400).json({ 
        success: false, 
        message: "Goal ID and User ID are required" 
      });
    }

    const updatedGoal = await goalModel.findOneAndUpdate(
      { _id: goalId, userid },
      updateData,
      { new: true }
    );

    if (!updatedGoal) {
      return res.status(404).json({ 
        success: false, 
        message: "Goal not found" 
      });
    }

    res.status(200).json({ 
      success: true, 
      message: "Goal updated successfully",
      data: updatedGoal
    });
  } catch (error) {
    console.error("Update Goal Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Delete a goal
const deleteGoal = async (req, res) => {
  try {
    const { goalId, userid } = req.body;
    if (!goalId || !userid) {
      return res.status(400).json({ 
        success: false, 
        message: "Goal ID and User ID are required" 
      });
    }

    const deletedGoal = await goalModel.findOneAndDelete({
      _id: goalId,
      userid
    });

    if (!deletedGoal) {
      return res.status(404).json({ 
        success: false, 
        message: "Goal not found" 
      });
    }

    res.status(200).json({ 
      success: true, 
      message: "Goal deleted successfully"
    });
  } catch (error) {
    console.error("Delete Goal Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Update goal progress
const updateGoalProgress = async (req, res) => {
  try {
    const { goalId, userid, currentAmount } = req.body;
    if (!goalId || !userid || currentAmount === undefined) {
      return res.status(400).json({ 
        success: false, 
        message: "Goal ID, User ID, and current amount are required" 
      });
    }

    const goal = await goalModel.findOne({ _id: goalId, userid });
    if (!goal) {
      return res.status(404).json({ 
        success: false, 
        message: "Goal not found" 
      });
    }

    goal.currentAmount = currentAmount;
    
    // Check if goal is completed
    if (currentAmount >= goal.targetAmount) {
      goal.status = 'completed';
      goal.completedAt = new Date();
    }

    await goal.save();

    res.status(200).json({ 
      success: true, 
      message: "Goal progress updated successfully",
      data: goal
    });
  } catch (error) {
    console.error("Update Goal Progress Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  getGoals,
  saveGoal,
  updateGoal,
  deleteGoal,
  updateGoalProgress
};
