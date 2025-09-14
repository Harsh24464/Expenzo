const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    userid: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      required: true,
      enum: ['budget_alert', 'recurring_reminder', 'expense_insight', 'system_update', 'bill_reminder']
    },
    title: {
      type: String,
      required: true
    },
    message: {
      type: String,
      required: true
    },
    data: {
      type: mongoose.Schema.Types.Mixed, // Store additional data like transaction ID, budget ID, etc.
    },
    isRead: {
      type: Boolean,
      default: false
    },
    priority: {
      type: String,
      default: 'medium',
      enum: ['low', 'medium', 'high', 'urgent']
    },
    scheduledFor: {
      type: Date,
      default: Date.now
    },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
    }
  },
  { timestamps: true }
);

// Indexes
notificationSchema.index({ userid: 1, isRead: 1 });
notificationSchema.index({ userid: 1, type: 1 });
notificationSchema.index({ scheduledFor: 1 });

const notificationModel = mongoose.model("notifications", notificationSchema);
module.exports = notificationModel;
