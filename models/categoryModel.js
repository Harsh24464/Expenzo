const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
  {
    userid: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: [true, "Category name is required"],
    },
    type: {
      type: String,
      required: true,
      enum: ['income', 'expense', 'both'],
      default: 'expense'
    },
    icon: {
      type: String,
      required: true,
    },
    color: {
      type: String,
      required: true,
      default: '#1890ff'
    },
    description: {
      type: String,
    },
    isDefault: {
      type: Boolean,
      default: false
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

// Indexes
categorySchema.index({ userid: 1, name: 1 }, { unique: true });
categorySchema.index({ userid: 1, type: 1 });
categorySchema.index({ userid: 1, isActive: 1 });

const categoryModel = mongoose.model("categories", categorySchema);
module.exports = categoryModel;
