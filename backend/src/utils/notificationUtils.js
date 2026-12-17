const Notification = require('../models/Notification');
const { io } = require('../utils/socketUtils');

/**
 * Send a notification
 * @param {Object} options - Notification options
 * @param {ObjectId} options.recipient - Recipient user ID
 * @param {String} options.recipientModel - Recipient model name
 * @param {String} options.title - Notification title
 * @param {String} options.message - Notification message
 * @param {String} options.type - Notification type
 * @param {ObjectId} options.relatedItem - Related item ID
 * @param {String} options.relatedItemModel - Related item model
 */
exports.sendNotification = async (options) => {
  const {
    recipient,
    recipientModel,
    title,
    message,
    type,
    relatedItem,
    relatedItemModel
  } = options;

  try {
    const notification = new Notification({
      recipient,
      recipientModel,
      title,
      message,
      type,
      relatedItem,
      relatedItemModel
    });

    await notification.save();

    // Emit to socket if available
    if (io) {
      io.to(`user_${recipient}`).emit('notification', notification);
    }

    return notification;
  } catch (error) {
    console.error('Error sending notification:', error);
    return null;
  }
};

/**
 * Get unread notifications for a user
 * @param {ObjectId} userId - User ID
 * @param {String} userModel - User model name
 * @returns {Array} - Array of notifications
 */
exports.getUnreadNotifications = async (userId, userModel = 'User') => {
  return await Notification.find({
    recipient: userId,
    recipientModel: userModel,
    isRead: false
  }).sort({ createdAt: -1 });
};

/**
 * Mark notifications as read
 * @param {ObjectId} userId - User ID
 * @param {String} userModel - User model name
 * @returns {Object} - Result
 */
exports.markNotificationsAsRead = async (userId, userModel = 'User') => {
  return await Notification.updateMany(
    {
      recipient: userId,
      recipientModel: userModel,
      isRead: false
    },
    {
      isRead: true,
      readAt: new Date()
    }
  );
};

/**
 * Delete old notifications
 * @param {Number} days - Number of days to keep
 * @returns {Object} - Result
 */
exports.deleteOldNotifications = async (days = 30) => {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);

  return await Notification.deleteMany({
    createdAt: { $lt: cutoffDate }
  });
};