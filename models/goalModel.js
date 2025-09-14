const mongoose = require("mongoose");

const goalSchema = new mongoose.Schema(
  {
    userid: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: [true, "Goal name is required"],
    },
    type: {
      type: String,
      required: true,
      enum: ['savings', 'expense_limit', 'income_target', 'debt_payoff', 'investment'],
      default: 'savings'
    },
    targetAmount: {
      type: Number,
      required: [true, "Target amount is required"],
      min: 0
    },
    currentAmount: {
      type: Number,
      default: 0,
      min: 0
    },
    endDate: {
      type: Date,
      required: [true, "End date is required"],
    },
    description: {
      type: String,
    },
    status: {
      type: String,
      enum: ['active', 'completed', 'paused', 'cancelled'],
      default: 'active'
    },
    completedAt: {
      type: Date,
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

// Indexes
goalSchema.index({ userid: 1, status: 1 });
goalSchema.index({ userid: 1, type: 1 });
goalSchema.index({ userid: 1, endDate: 1 });
goalSchema.index({ userid: 1, isActive: 1 });

const goalModel = mongoose.model("goals", goalSchema);
module.exports = goalModel;
