const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    userid: {
      type: String,
      required: true,
    },
    amount: {
      type: Number,
      required: [true, "amount is required"],
    },
    type: {
      type: String,
      required: [true, "type is required"],
      enum: ['income', 'expense']
    },
    category: {
      type: String,
      required: [true, "cat is required"],
    },
    reference: {
      type: String,
    },
    description: {
      type: String,
      required: [true, "desc is required"],
    },
    date: {
      type: Date,
      required: [true, "data is required"],
    },
    // New fields for enhanced features
    wallet: {
      type: String,
      default: 'cash',
      enum: ['cash', 'bank', 'upi', 'credit_card', 'debit_card', 'savings']
    },
    currency: {
      type: String,
      default: 'USD',
      enum: ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'CAD', 'AUD']
    },
    isRecurring: {
      type: Boolean,
      default: false
    },
    recurringPattern: {
      frequency: {
        type: String,
        enum: ['daily', 'weekly', 'monthly', 'yearly']
      },
      interval: {
        type: Number,
        default: 1
      },
      endDate: Date,
      nextDueDate: Date
    },
    tags: [String],
    location: {
      type: String
    },
    attachments: [String], // File URLs
    status: {
      type: String,
      default: 'completed',
      enum: ['pending', 'completed', 'cancelled']
    }
  },
  { timestamps: true }
);

// Indexes for better performance
transactionSchema.index({ userid: 1, date: -1 });
transactionSchema.index({ userid: 1, category: 1 });
transactionSchema.index({ userid: 1, type: 1 });

const transactionModel = mongoose.model("transactions", transactionSchema);
module.exports = transactionModel;