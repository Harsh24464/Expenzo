const mongoose = require("mongoose");

const insightSchema = new mongoose.Schema(
  {
    userid: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      required: true,
      enum: ['expense_analysis', 'spending_trend', 'budget_performance', 'category_breakdown', 'prediction', 'anomaly_detection']
    },
    title: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    data: {
      type: mongoose.Schema.Types.Mixed, // Store charts data, statistics, etc.
    },
    period: {
      startDate: Date,
      endDate: Date,
      type: {
        type: String,
        enum: ['daily', 'weekly', 'monthly', 'yearly']
      }
    },
    confidence: {
      type: Number,
      min: 0,
      max: 100,
      default: 85
    },
    isActive: {
      type: Boolean,
      default: true
    },
    generatedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

// Indexes
insightSchema.index({ userid: 1, type: 1 });
insightSchema.index({ userid: 1, generatedAt: -1 });
insightSchema.index({ userid: 1, isActive: 1 });

const insightModel = mongoose.model("insights", insightSchema);
module.exports = insightModel;
