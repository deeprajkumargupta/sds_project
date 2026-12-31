const Registration = require('./registration.model');
const { registerForEvent, cancelRegistration, generateTicketQr } = require('./registration.service');
const asyncHandler = require('../../utils/asyncHandler');

const register = asyncHandler(async (req, res) => {
  const result = await registerForEvent(req.params.eventId, req.user._id);
  res.status(201).json({
    success: true,
    message: 'Successfully registered for the event',
    data: {
      ...result.registration.toObject(),
      qrDataUrl: result.qrDataUrl,
    },
  });
});

const getMyRegistrations = asyncHandler(async (req, res) => {
  const registrations = await Registration.find({ studentId: req.user._id })
    .populate({
      path: 'eventId',
      populate: { path: 'category', select: 'name color' },
    })
    .sort({ registeredAt: -1 });

  const enriched = await Promise.all(
    registrations.map(async (r) => ({
      ...r.toObject(),
      qrDataUrl: r.status !== 'cancelled' ? await generateTicketQr(r.ticketId) : null,
    }))
  );

  res.json({ success: true, data: enriched });
});

const getEventRegistrations = asyncHandler(async (req, res) => {
  const registrations = await Registration.find({ eventId: req.params.eventId })
    .populate('studentId', 'name email department yearOfStudy rollNumber phone')
    .populate('checkedInBy', 'name email')
    .sort({ registeredAt: -1 });

  res.json({ success: true, data: registrations });
});

const cancel = asyncHandler(async (req, res) => {
  const reg = await cancelRegistration(req.params.id, req.user._id);
  res.json({ success: true, message: 'Registration cancelled successfully', data: reg });
});

module.exports = { register, getMyRegistrations, getEventRegistrations, cancel };
