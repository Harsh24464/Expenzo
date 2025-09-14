const express = require("express");
const { 
  getGoals, 
  saveGoal, 
  updateGoal, 
  deleteGoal,
  updateGoalProgress
} = require("../controller/goalController");
const auth = require("../middleware/auth");

const router = express.Router();

router.post("/get-goals", auth, getGoals);
router.post("/save-goal", auth, saveGoal);
router.post("/update-goal", auth, updateGoal);
router.post("/delete-goal", auth, deleteGoal);
router.post("/update-progress", auth, updateGoalProgress);

module.exports = router;
