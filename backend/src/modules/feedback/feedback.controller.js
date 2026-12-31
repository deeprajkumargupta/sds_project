const Feedback = require('./feedback.model');
const Event = require('../events/event.model');
const Registration = require('../registrations/registration.model');
const ApiError = require('../../utils/ApiError');
const asyncHandler = require('../../utils/asyncHandler');

const submitFeedback = asyncHandler(async (req, res) => {
  const { eventId, rating, comment } = req.body;

  const event = await Event.findById(eventId);
  if (!event) throw new ApiError(404, 'Event not found.');
  if (event.status !== 'completed') {
    throw new ApiError(400, 'Feedback can only be submitted after the event is completed.');
  }

  const registration = await Registration.findOne({
    eventId,
    studentId: req.user._id,
    status: 'attended',
  });
  if (!registration) {
    throw new ApiError(403, 'Only students who attended this event can submit feedback.');
  }

  const existing = await Feedback.findOne({ eventId, studentId: req.user._id });
  if (existing) {
    throw new ApiError(409, 'You have already submitted feedback for this event.');
  }

  const feedback = await Feedback.create({
    eventId,
    studentId: req.user._id,
    rating: Number(rating),
    comment: comment || '',
  });

  // Update cached average rating on the Event document
  const stats = await Feedback.aggregate([
    { $match: { eventId: event._id } },
    { $group: { _id: '$eventId', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  if (stats.length > 0) {
    event.averageRating = Math.round(stats[0].avg * 10) / 10;
    event.ratingsCount = stats[0].count;
    await event.save();
  }

  res.status(201).json({ success: true, message: 'Thank you for your feedback!', data: feedback });
});

const getEventFeedback = asyncHandler(async (req, res) => {
  const feedback = await Feedback.find({ eventId: req.params.eventId })
    .populate('studentId', 'name department yearOfStudy')
    .sort({ createdAt: -1 });

  const avgRating =
    feedback.length > 0
      ? Math.round((feedback.reduce((sum, f) => sum + f.rating, 0) / feedback.length) * 10) / 10
      : 0;

  res.json({ success: true, data: { averageRating: avgRating, count: feedback.length, feedback } });
});

module.exports = { submitFeedback, getEventFeedback };
