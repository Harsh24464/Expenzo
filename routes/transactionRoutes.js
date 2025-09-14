const express = require("express");
const { 
  addTransaction, 
  getAllTransaction, 
  editTransection, 
  deleteTransection,
  getTransactionStats,
  getRecurringTransactions,
  generateRecurringTransactions
} = require("../controller/transactionCtr");
const auth = require("../middleware/auth");

const router = express.Router();

// Basic CRUD operations
router.post("/add-transaction", auth, addTransaction);
router.post("/get-transaction", auth, getAllTransaction);
router.post("/edit-transaction", auth, editTransection);
router.post("/delete-transaction", auth, deleteTransection);

// Enhanced features
router.post("/get-stats", auth, getTransactionStats);
router.post("/get-recurring", auth, getRecurringTransactions);
router.post("/generate-recurring", auth, generateRecurringTransactions);

module.exports = router;
