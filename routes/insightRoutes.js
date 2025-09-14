const express = require("express");
const { 
  generateExpenseAnalysis, 
  getSpendingPredictions, 
  getAllInsights 
} = require("../controller/insightController");
const auth = require("../middleware/auth");

const router = express.Router();

router.post("/generate-analysis", auth, generateExpenseAnalysis);
router.post("/get-predictions", auth, getSpendingPredictions);
router.post("/get-insights", auth, getAllInsights);

module.exports = router;
