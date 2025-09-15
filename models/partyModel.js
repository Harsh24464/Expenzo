const mongoose = require("mongoose");
const partySchema = new mongoose.Schema({
  userid: { type:String, required:true },
  name: { type:String, required:true },
  phone: String,
  notes: String,
  balance: { type:Number, default:0 }
}, { timestamps:true });
partySchema.index({ userid:1, name:1 }, { unique:true });
module.exports = mongoose.model("parties", partySchema);