const mongoose = require("mongoose");

const achievementSchema = new mongoose.Schema(
  {
    userid: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: [true, "Achievement title is required"],
    },
    description: {
      type: String,
      required: [true, "Achievement description is required"],
    },
    icon: {
      type: String,
      required: true,
    },
    points: {
      type: Number,
      required: true,
      min: 0
    },
    unlocked: {
      type: Boolean,
      default: false
    },
    unlockedAt: {
      type: Date,
    },
    category: {
      type: String,
      enum: ['goal', 'saving', 'streak', 'milestone', 'special'],
      default: 'milestone'
    }
  },
  { timestamps: true }
);

// Indexes
achievementSchema.index({ userid: 1, unlocked: 1 });
achievementSchema.index({ userid: 1, category: 1 });

const achievementModel = mongoose.model("achievements", achievementSchema);
module.exports = achievementModel;
