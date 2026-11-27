const Notification = require('../models/Notification');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/apiResponse');

// @desc    Get notifications for current user
// @route   GET /api/notifications
// @access  Private
const getNotifications = async (req, res) => {
  try {
    const { page = 1, limit = 20, unreadOnly } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const query = { recipient: req.user._id };
    if (unreadOnly === 'true') query.isRead = false;

    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find(query)
        .populate('sender', 'firstName lastName avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Notification.countDocuments(query),
      Notification.countDocuments({ recipient: req.user._id, isRead: false }),
    ]);

    return paginatedResponse(res, notifications, {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
      unreadCount,
    });
  } catch (error) {
    return errorResponse(res, 'Failed to fetch notifications', 500);
  }
};

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return errorResponse(res, 'Notification not found', 404);
    }

    if (notification.recipient.toString() !== req.user._id.toString()) {
      return errorResponse(res, 'Not authorized', 403);
    }

    notification.isRead = true;
    notification.readAt = new Date();
    await notification.save();

    return successResponse(res, notification, 'Notification marked as read');
  } catch (error) {
    return errorResponse(res, 'Failed to update notification', 500);
  }
};

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/read-all
// @access  Private
const markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { recipient: req.user._id, isRead: false },
      { isRead: true, readAt: new Date() }
    );

    return successResponse(res, null, 'All notifications marked as read');
  } catch (error) {
    return errorResponse(res, 'Failed to update notifications', 500);
  }
};

// @desc    Delete notification
// @route   DELETE /api/notifications/:id
// @access  Private
const deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return errorResponse(res, 'Notification not found', 404);
    }

    if (notification.recipient.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return errorResponse(res, 'Not authorized', 403);
    }

    await notification.deleteOne();
    return successResponse(res, null, 'Notification deleted');
  } catch (error) {
    return errorResponse(res, 'Failed to delete notification', 500);
  }
};

// @desc    Delete all read notifications
// @route   DELETE /api/notifications/clear
// @access  Private
const clearNotifications = async (req, res) => {
  try {
    await Notification.deleteMany({ recipient: req.user._id, isRead: true });
    return successResponse(res, null, 'Read notifications cleared');
  } catch (error) {
    return errorResponse(res, 'Failed to clear notifications', 500);
  }
};

// @desc    Get unread count
// @route   GET /api/notifications/unread-count
// @access  Private
const getUnreadCount = async (req, res) => {
  try {
    const count = await Notification.countDocuments({
      recipient: req.user._id,
      isRead: false,
    });
    return successResponse(res, { count });
  } catch (error) {
    return errorResponse(res, 'Failed to get unread count', 500);
  }
};

// @desc    Send broadcast notification (Admin)
// @route   POST /api/notifications/broadcast
// @access  Private (Admin)
const broadcastNotification = async (req, res) => {
  try {
    const { title, message, targetRole, priority } = req.body;

    const User = require('../models/User');
    const query = { isActive: true };
    if (targetRole) query.role = targetRole;

    const users = await User.find(query).select('_id');
    const notifications = users.map((user) => ({
      recipient: user._id,
      sender: req.user._id,
      type: 'system',
      title,
      message,
      priority: priority || 'normal',
    }));

    await Notification.insertMany(notifications);
    return successResponse(res, { count: notifications.length }, `Broadcast sent to ${notifications.length} users`);
  } catch (error) {
    return errorResponse(res, 'Failed to broadcast notification', 500);
  }
};

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  clearNotifications,
  getUnreadCount,
  broadcastNotification,
};
