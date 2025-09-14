const notificationModel = require("../models/notificationModel");

// Get all notifications for user
const getNotifications = async (req, res) => {
  try {
    const { userid, page = 1, limit = 20, unreadOnly = false } = req.body;
    if (!userid) return res.status(400).json({ success: false, message: "User ID is required" });

    let query = { userid };
    if (unreadOnly) {
      query.isRead = false;
    }

    const skip = (page - 1) * limit;
    
    const notifications = await notificationModel
      .find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await notificationModel.countDocuments(query);
    const unreadCount = await notificationModel.countDocuments({ userid, isRead: false });

    res.status(200).json({ 
      success: true, 
      data: notifications,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      },
      unreadCount
    });
  } catch (error) {
    console.error("Get Notifications Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Mark notification as read
const markAsRead = async (req, res) => {
  try {
    const { notificationId } = req.body;
    if (!notificationId) return res.status(400).json({ success: false, message: "Notification ID is required" });

    await notificationModel.findByIdAndUpdate(notificationId, { isRead: true });
    
    res.status(200).json({ success: true, message: "Notification marked as read" });
  } catch (error) {
    console.error("Mark as Read Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Mark all notifications as read
const markAllAsRead = async (req, res) => {
  try {
    const { userid } = req.body;
    if (!userid) return res.status(400).json({ success: false, message: "User ID is required" });

    await notificationModel.updateMany({ userid, isRead: false }, { isRead: true });
    
    res.status(200).json({ success: true, message: "All notifications marked as read" });
  } catch (error) {
    console.error("Mark All as Read Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Delete notification
const deleteNotification = async (req, res) => {
  try {
    const { notificationId } = req.body;
    if (!notificationId) return res.status(400).json({ success: false, message: "Notification ID is required" });

    await notificationModel.findByIdAndDelete(notificationId);
    
    res.status(200).json({ success: true, message: "Notification deleted" });
  } catch (error) {
    console.error("Delete Notification Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Create notification
const createNotification = async (req, res) => {
  try {
    const { userid, type, title, message, data, priority = 'medium', scheduledFor } = req.body;
    
    if (!userid || !type || !title || !message) {
      return res.status(400).json({ 
        success: false, 
        message: "User ID, type, title, and message are required" 
      });
    }

    const notification = new notificationModel({
      userid,
      type,
      title,
      message,
      data,
      priority,
      scheduledFor: scheduledFor || new Date()
    });

    await notification.save();
    
    res.status(201).json({ 
      success: true, 
      message: "Notification created successfully",
      data: notification
    });
  } catch (error) {
    console.error("Create Notification Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  createNotification
};
