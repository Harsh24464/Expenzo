const partyModel = require("../models/partyModel");
const ledgerEntryModel = require("../models/ledgerEntryModel");
const transactionModel = require("../models/transactionModel");

const upsertBalance = async (userid, partyId) => {
  const agg = await ledgerEntryModel.aggregate([
    { $match: { userid, partyId, status: 'open' } },
    { $group: {
      _id: null,
      give: { $sum: { $cond: [{ $eq: ['$direction','give'] }, '$amount', 0] } },
      take: { $sum: { $cond: [{ $eq: ['$direction','take'] }, '$amount', 0] } }
    } }
  ]);
  const give = agg[0]?.give || 0, take = agg[0]?.take || 0;
  await partyModel.findByIdAndUpdate(partyId, { balance: give - take });
};

const createParty = async (req, res) => {
  try {
    const { userid, name, phone, notes } = req.body;
    if (!userid || !name) return res.status(400).json({ success:false, message:"userid and name required" });
    const party = await partyModel.create({ userid, name, phone, notes });
    res.status(201).json({ success:true, data:party });
  } catch (e) { res.status(500).json({ success:false, error:e.message }); }
};

const listParties = async (req, res) => {
  try {
    const { userid } = req.body;
    const parties = await partyModel.find({ userid }).sort({ updatedAt:-1 });
    res.json({ success:true, data:parties });
  } catch (e) { res.status(500).json({ success:false, error:e.message }); }
};

const addEntry = async (req, res) => {
  try {
    const { userid, partyId, direction, amount, date, note, reference, createTransaction = true, wallet = 'cash' } = req.body;
    if (!userid || !partyId || !direction || !amount || !date) {
      return res.status(400).json({ success:false, message:"userid, partyId, direction, amount, date required" });
    }
    let linked = null;
    if (createTransaction) {
      const type = direction === 'give' ? 'expense' : 'income';
      linked = await transactionModel.create({
        userid, amount:Number(amount), type,
        description: note || 'Lend/Borrow', reference: reference || 'lend_borrow',
        date: new Date(date), wallet, category:'lend_borrow', currency:'INR', status:'completed'
      });
    }
    const entry = await ledgerEntryModel.create({
      userid, partyId, direction, amount:Number(amount), date:new Date(date),
      note, reference, createTransaction: !!createTransaction, transactionId: linked?._id || null, wallet
    });
    await upsertBalance(userid, partyId);
    res.status(201).json({ success:true, data:{ entry, transaction: linked } });
  } catch (e) { res.status(500).json({ success:false, error:e.message }); }
};

const listEntries = async (req, res) => {
  try {
    const { userid, partyId, direction, wallet, status, dateFrom, dateTo, search } = req.body;
    const q = { userid };
    if (partyId) q.partyId = partyId;
    if (direction && ['give','take'].includes(direction)) q.direction = direction;
    if (wallet && wallet !== 'all') q.wallet = wallet;
    if (status && ['open','settled'].includes(status)) q.status = status;
    if (dateFrom || dateTo) {
      q.date = {};
      if (dateFrom) q.date.$gte = new Date(dateFrom);
      if (dateTo) q.date.$lte = new Date(dateTo);
    }
    if (search) {
      q.$or = [
        { note: { $regex: search, $options: 'i' } },
        { reference: { $regex: search, $options: 'i' } }
      ];
    }
    const entries = await ledgerEntryModel.find(q).sort({ date:-1 });
    res.json({ success:true, data:entries });
  } catch (e) { res.status(500).json({ success:false, error:e.message }); }
};

const settleParty = async (req, res) => {
  try {
    const { userid, partyId } = req.body;
    await ledgerEntryModel.updateMany({ userid, partyId, status:'open' }, { $set: { status:'settled' } });
    await upsertBalance(userid, partyId);
    const party = await partyModel.findById(partyId);
    res.json({ success:true, message:'Settled', data:party });
  } catch (e) { res.status(500).json({ success:false, error:e.message }); }
};

const deleteEntry = async (req, res) => {
  try {
    const { userid, entryId, deleteLinkedTransaction = false } = req.body;
    if (!userid || !entryId) return res.status(400).json({ success:false, message:'userid and entryId required' });

    const entry = await ledgerEntryModel.findOne({ _id: entryId, userid });
    if (!entry) return res.status(404).json({ success:false, message:'Entry not found' });

    const partyId = entry.partyId;
    const transactionId = entry.transactionId;

    await ledgerEntryModel.deleteOne({ _id: entryId });

    if (deleteLinkedTransaction && transactionId) {
      await transactionModel.deleteOne({ _id: transactionId, userid });
    }

    await upsertBalance(userid, partyId);

    res.json({ success:true, message:'Entry deleted' });
  } catch (e) { res.status(500).json({ success:false, error:e.message }); }
};

module.exports = { createParty, listParties, addEntry, listEntries, settleParty, deleteEntry };