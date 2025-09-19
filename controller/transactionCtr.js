const transactionModel = require("../models/transactionModel");
const moment = require("moment");
const userModel = require("../models/userModel");

// Get all transactions with enhanced filtering
const getAllTransaction = async (req, res) => {
  try {
    const {
      frequency,
      selectDate,
      type,
      wallet,
      search,
      sortBy,
      sortOrder,
      page = 1,
      limit = 50
    } = req.body;
    const { userid } = req.body;
    if (!userid) return res.status(400).json({ success: false, message: "User ID is required" });

    // Build query
    let query = { userid };

    // Date filtering
    if (frequency !== 'custom') {
      query.date = {
        $gt: moment().subtract(Number(frequency), 'd').toDate()
      };
    } else if (selectDate && selectDate.length === 2) {
      query.date = {
        $gte: selectDate[0],
        $lte: selectDate[1]
      };
    }

    // Type filtering
    if (type && type !== 'all') {
      query.type = type;
    }

    // Wallet filtering
    if (wallet && wallet !== 'all') {
      query.wallet = wallet;
    }

    // Search functionality
    if (search) {
      query.$or = [
        { description: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
        { reference: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // Sorting
    let sort = {};
    if (sortBy) {
      sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
    } else {
      sort.date = -1; // Default sort by date descending
    }

    // Pagination
    const skip = (page - 1) * limit;

    const transactions = await transactionModel
      .find(query)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count for pagination
    const total = await transactionModel.countDocuments(query);
    res.status(200).json({ 
      success: true, 
      data: transactions,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error("Get Transactions Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

const deleteTransaction = async (req, res) => {
  try {
    await transactionModel.findOneAndDelete({ _id: req.body.transactionId });
    res.status(200).json({ success: true, message: "Transaction Deleted!" });

  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, error: error.message });
  }
};

const editTransaction = async (req, res) => {
  try {
    await transactionModel.findOneAndUpdate(
      { _id: req.body.transactionId },
      req.body.payload
    );
    res.status(200).json({ success: true, message: "Transaction Updated Successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Add new transaction
const addTransaction = async (req, res) => {
  try {
    const user = await userModel.findById(req.body.userid);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    // Force currency to INR
    const transactionData = {
      ...req.body,
      currency: 'INR'
    };
    const newTransaction = new transactionModel(transactionData);
    await newTransaction.save();
    res.status(201).json({ success: true, message: "Transaction Created Successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get transaction statistics
const getTransactionStats = async (req, res) => {
  try {
    const { userid, period = 'monthly' } = req.body;
    if (!userid) return res.status(400).json({ success: false, message: "User ID is required" });

    let dateFilter = {};
    const now = moment();

    switch (period) {
      case 'daily':
        dateFilter = {
          $gte: now.startOf('day').toDate(),
          $lte: now.endOf('day').toDate()
        };
        break;
      case 'weekly':
        dateFilter = {
          $gte: now.startOf('week').toDate(),
          $lte: now.endOf('week').toDate()
        };
        break;
      case 'monthly':
        dateFilter = {
          $gte: now.startOf('month').toDate(),
          $lte: now.endOf('month').toDate()
        };
        break;
      case 'yearly':
        dateFilter = {
          $gte: now.startOf('year').toDate(),
          $lte: now.endOf('year').toDate()
        };
        break;
    }

    const stats = await transactionModel.aggregate([
      { $match: { userid, date: dateFilter } },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
          average: { $avg: '$amount' }
        }
      }
    ]);

    // Get category breakdown
    const categoryStats = await transactionModel.aggregate([
      { $match: { userid, date: dateFilter, type: 'expense' } },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { total: -1 } },
      { $limit: 10 }
    ]);

    res.status(200).json({
      success: true,
      data: {
        typeStats: stats,
        categoryStats,
        period
      }
    });
  } catch (error) {
    console.error("Get Stats Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get recurring transactions
const getRecurringTransactions = async (req, res) => {
  try {
    const { userid } = req.body;
    if (!userid) return res.status(400).json({ success: false, message: "User ID is required" });

    const recurringTransactions = await transactionModel.find({
      userid,
      isRecurring: true,
      'recurringPattern.nextDueDate': { $lte: new Date() }
    });

    res.status(200).json({ success: true, data: recurringTransactions });
  } catch (error) {
    console.error("Get Recurring Transactions Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Generate recurring transactions
const generateRecurringTransactions = async (req, res) => {
  try {
    const { userid } = req.body;
    if (!userid) return res.status(400).json({ success: false, message: "User ID is required" });

    const dueTransactions = await transactionModel.find({
      userid,
      isRecurring: true,
      'recurringPattern.nextDueDate': { $lte: new Date() }
    });

    const generatedTransactions = [];

    for (const transaction of dueTransactions) {
      const newTransaction = {
        ...transaction.toObject(),
        _id: undefined,
        date: transaction.recurringPattern.nextDueDate,
        createdAt: new Date(),
        updatedAt: new Date(),
        currency: 'INR' // Force INR
      };

      // Calculate next due date
      const nextDueDate = moment(transaction.recurringPattern.nextDueDate)
        .add(transaction.recurringPattern.interval, transaction.recurringPattern.frequency)
        .toDate();

      // Update the original transaction's next due date
      await transactionModel.findByIdAndUpdate(transaction._id, {
        'recurringPattern.nextDueDate': nextDueDate
      });

      // Create new transaction
      const created = await transactionModel.create(newTransaction);
      generatedTransactions.push(created);
    }

    res.status(200).json({
      success: true,
      message: `Generated ${generatedTransactions.length} recurring transactions`,
      data: generatedTransactions
    });
  } catch (error) {
    console.error("Generate Recurring Transactions Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  getAllTransaction,
  addTransaction,
  editTransaction,
  deleteTransaction,
  getTransactionStats,
  getRecurringTransactions,
  generateRecurringTransactions
};

