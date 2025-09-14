const mongoose = require("mongoose");

const currencySchema = new mongoose.Schema(
  {
    baseCurrency: {
      type: String,
      required: true,
      default: 'USD'
    },
    rates: {
      type: Map,
      of: Number,
      required: true
    },
    lastUpdated: {
      type: Date,
      default: Date.now
    },
    source: {
      type: String,
      default: 'api'
    }
  },
  { timestamps: true }
);

// Index
currencySchema.index({ baseCurrency: 1, lastUpdated: -1 });

const currencyModel = mongoose.model("currencies", currencySchema);
module.exports = currencyModel;
