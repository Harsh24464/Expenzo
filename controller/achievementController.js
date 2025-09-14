const achievementModel = require("../models/achievementModel");

// Get all achievements for a user
const getAchievements = async (req, res) => {
  try {
    const { userid } = req.body;
    if (!userid) return res.status(400).json({ success: false, message: "User ID is required" });

    let achievements = await achievementModel.find({ userid });
    
    // If no achievements exist, create default ones
    if (achievements.length === 0) {
      const defaultAchievements = [
        {
          userid,
          title: 'First Goal Set',
          description: 'Set your first financial goal',
          icon: '🎯',
          points: 10,
          unlocked: false
        },
        {
          userid,
          title: 'Goal Achiever',
          description: 'Complete your first goal',
          icon: '🏆',
          points: 50,
          unlocked: false
        },
        {
          userid,
          title: 'Saver',
          description: 'Save $1000',
          icon: '💰',
          points: 25,
          unlocked: false
        },
        {
          userid,
          title: 'Big Saver',
          description: 'Save $5000',
          icon: '💎',
          points: 100,
          unlocked: false
        },
        {
          userid,
          title: 'Streak Master',
          description: 'Maintain a 30-day streak',
          icon: '🔥',
          points: 75,
          unlocked: false
        }
      ];

      achievements = await achievementModel.insertMany(defaultAchievements);
    }

    res.status(200).json({ success: true, data: achievements });
  } catch (error) {
    console.error("Get Achievements Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Unlock an achievement
const unlockAchievement = async (req, res) => {
  try {
    const { userid, achievementId } = req.body;
    if (!userid || !achievementId) {
      return res.status(400).json({ 
        success: false, 
        message: "User ID and Achievement ID are required" 
      });
    }

    const achievement = await achievementModel.findOneAndUpdate(
      { _id: achievementId, userid },
      { unlocked: true, unlockedAt: new Date() },
      { new: true }
    );

    if (!achievement) {
      return res.status(404).json({ 
        success: false, 
        message: "Achievement not found" 
      });
    }

    res.status(200).json({ 
      success: true, 
      message: "Achievement unlocked!",
      data: achievement
    });
  } catch (error) {
    console.error("Unlock Achievement Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Update an achievement
const updateAchievement = async (req, res) => {
  try {
    const { userid, achievementId, ...updateData } = req.body;
    if (!userid || !achievementId) {
      return res.status(400).json({ 
        success: false, 
        message: "User ID and Achievement ID are required" 
      });
    }

    const updatedAchievement = await achievementModel.findOneAndUpdate(
      { _id: achievementId, userid },
      updateData,
      { new: true }
    );

    if (!updatedAchievement) {
      return res.status(404).json({ 
        success: false, 
        message: "Achievement not found" 
      });
    }

    res.status(200).json({ 
      success: true, 
      message: "Achievement updated successfully",
      data: updatedAchievement
    });
  } catch (error) {
    console.error("Update Achievement Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  getAchievements,
  unlockAchievement,
  updateAchievement
};
