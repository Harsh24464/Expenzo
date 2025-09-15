const mongoose = require("mongoose");
const ledgerEntrySchema = new mongoose.Schema({
  userid: { type:String, required:true },
  partyId: { type: mongoose.Schema.Types.ObjectId, ref:'parties', required:true },
  direction: { type:String, enum:['give','take'], required:true },
  amount: { type:Number, required:true },
  date: { type:Date, required:true },
  note: String,
  reference: String,
  status: { type:String, enum:['open','settled'], default:'open' },
  createTransaction: { type:Boolean, default:true },
  transactionId: { type: mongoose.Schema.Types.ObjectId, ref:'transactions' },
  wallet: { type:String, default:'cash', enum:['cash','bank','upi','credit_card','debit_card','savings'] }
}, { timestamps:true });
ledgerEntrySchema.index({ userid:1, partyId:1, date:-1 });
module.exports = mongoose.model("ledger_entries", ledgerEntrySchema);