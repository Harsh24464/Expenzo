const express = require("express");
const { 
  getNotifications, 
  markAsRead, 
  markAllAsRead, 
  deleteNotification, 
  createNotification 
} = require("../controller/notificationController");
const auth = require("../middleware/auth");

const router = express.Router();

router.post("/get-notifications", auth, getNotifications);
router.post("/mark-read", auth, markAsRead);
router.post("/mark-all-read", auth, markAllAsRead);
router.post("/delete-notification", auth, deleteNotification);
router.post("/create-notification", auth, createNotification);

module.exports = router;
