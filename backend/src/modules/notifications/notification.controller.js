const Notification = require('./notification.model');
const Announcement = require('./announcement.model');
const Registration = require('../registrations/registration.model');
const Event = require('../events/event.model');
const ApiError = require('../../utils/ApiError');
const asyncHandler = require('../../utils/asyncHandler');

const getMyNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ userId: req.user._id })
    .populate('eventId', 'title startTime venue')
    .sort({ createdAt: -1 })
    .limit(50);

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  res.json({ success: true, data: { notifications, unreadCount } });
});

const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { isRead: true },
    { new: true }
  );
  if (!notification) throw new ApiError(404, 'Notification not found.');
  res.json({ success: true, message: 'Marked as read', data: notification });
});

const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ userId: req.user._id, isRead: false }, { isRead: true });
  res.json({ success: true, message: 'All notifications marked as read' });
});

const createAnnouncement = asyncHandler(async (req, res) => {
  const { eventId, title, message } = req.body;
  if (!eventId || !title || !message) {
    throw new ApiError(400, 'eventId, title, and message are required.');
  }

  const event = await Event.findById(eventId);
  if (!event) throw new ApiError(404, 'Event not found.');

  const announcement = await Announcement.create({
    eventId,
    title,
    message,
    createdBy: req.user._id,
  });

  // Deliver in-app notifications to all actively registered students
  const registrations = await Registration.find({
    eventId,
    status: { $in: ['registered', 'attended'] },
  }).select('studentId');

  if (registrations.length > 0) {
    const notifications = registrations.map((r) => ({
      userId: r.studentId,
      eventId,
      title,
      message,
      type: 'announcement',
    }));
    await Notification.insertMany(notifications);
  }

  res.status(201).json({
    success: true,
    message: `Announcement sent to ${registrations.length} registered participant(s).`,
    data: announcement,
  });
});

const getEventAnnouncements = asyncHandler(async (req, res) => {
  const announcements = await Announcement.find({ eventId: req.params.eventId })
    .populate('createdBy', 'name')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: announcements });
});

module.exports = {
  getMyNotifications,
  markAsRead,
  markAllAsRead,
  createAnnouncement,
  getEventAnnouncements,
};
