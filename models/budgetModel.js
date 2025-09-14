const mongoose = require("mongoose");

const budgetSchema = new mongoose.Schema(
  {
    userid: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
    },
    amount: {
      type: Number,
      required: [true, "Budget amount is required"],
      min: 0
    },
    period: {
      type: String,
      required: true,
      enum: ['monthly', 'yearly', 'weekly', 'daily']
    },
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    },
    spent: {
      type: Number,
      default: 0
    },
    currency: {
      type: String,
      default: 'USD'
    },
    isActive: {
      type: Boolean,
      default: true
    },
    alertThreshold: {
      type: Number,
      default: 80, // Alert when 80% of budget is spent
      min: 0,
      max: 100
    },
    notifications: {
      enabled: {
        type: Boolean,
        default: true
      },
      frequency: {
        type: String,
        default: 'weekly',
        enum: ['daily', 'weekly', 'monthly']
      }
    }
  },
  { timestamps: true }
);

// Indexes
budgetSchema.index({ userid: 1, category: 1 });
budgetSchema.index({ userid: 1, period: 1 });
budgetSchema.index({ userid: 1, isActive: 1 });

const budgetModel = mongoose.model("budgets", budgetSchema);
module.exports = budgetModel;
