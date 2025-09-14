const mongoose = require("mongoose");

const templateSchema = new mongoose.Schema(
  {
    userid: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: [true, "Template name is required"],
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: 0
    },
    type: {
      type: String,
      required: true,
      enum: ['income', 'expense'],
      default: 'expense'
    },
    category: {
      type: String,
      required: [true, "Category is required"],
    },
    description: {
      type: String,
    },
    wallet: {
      type: String,
      required: true,
      default: 'cash'
    },
    currency: {
      type: String,
      required: true,
      default: 'USD'
    },
    tags: [String],
    isRecurring: {
      type: Boolean,
      default: false
    },
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'yearly'],
      default: 'monthly'
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

// Indexes
templateSchema.index({ userid: 1, name: 1 });
templateSchema.index({ userid: 1, type: 1 });
templateSchema.index({ userid: 1, category: 1 });
templateSchema.index({ userid: 1, isActive: 1 });

const templateModel = mongoose.model("templates", templateSchema);
module.exports = templateModel;
