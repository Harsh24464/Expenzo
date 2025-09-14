const express = require("express");
const { 
  createBudget, 
  getAllBudgets, 
  deleteBudget, 
  checkBudgetAlerts 
} = require("../controller/budgetController");
const auth = require("../middleware/auth");

const router = express.Router();

router.post("/create-budget", auth, createBudget);
router.post("/get-budgets", auth, getAllBudgets);
router.post("/delete-budget", auth, deleteBudget);
router.post("/check-alerts", auth, checkBudgetAlerts);

module.exports = router;
