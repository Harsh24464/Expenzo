const express = require("express");
const { 
  getAchievements, 
  unlockAchievement, 
  updateAchievement
} = require("../controller/achievementController");
const auth = require("../middleware/auth");

const router = express.Router();

router.post("/get-achievements", auth, getAchievements);
router.post("/unlock-achievement", auth, unlockAchievement);
router.post("/update-achievement", auth, updateAchievement);

module.exports = router;
