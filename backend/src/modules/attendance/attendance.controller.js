const Registration = require('../registrations/registration.model');
const Event = require('../events/event.model');
const ApiError = require('../../utils/ApiError');
const asyncHandler = require('../../utils/asyncHandler');

const scanTicket = asyncHandler(async (req, res) => {
  const { ticketId, eventId } = req.body;

  const event = await Event.findById(eventId);
  if (!event) throw new ApiError(404, 'Event not found.');

  const registration = await Registration.findOne({ ticketId: ticketId.trim() })
    .populate('studentId', 'name email department rollNumber yearOfStudy')
    .populate('eventId', 'title venue startTime');

  if (!registration) {
    throw new ApiError(404, 'Invalid ticket ID. No matching registration found.');
  }

  if (String(registration.eventId._id) !== String(eventId)) {
    throw new ApiError(
      400,
      `This ticket belongs to "${registration.eventId.title}", not "${event.title}".`
    );
  }

  if (registration.status === 'cancelled') {
    throw new ApiError(400, 'This registration has been cancelled and cannot be checked in.');
  }

  if (registration.status === 'attended') {
    throw new ApiError(
      409,
      `Already checked in at ${new Date(registration.checkInTime).toLocaleString()}.`
    );
  }

  registration.status = 'attended';
  registration.checkInTime = new Date();
  registration.checkedInBy = req.user._id;
  await registration.save();

  res.json({
    success: true,
    message: `Attendance marked for ${registration.studentId.name}`,
    data: registration,
  });
});

const getEventAttendance = asyncHandler(async (req, res) => {
  const records = await Registration.find({
    eventId: req.params.eventId,
    status: { $ne: 'cancelled' },
  })
    .populate('studentId', 'name email department rollNumber yearOfStudy')
    .populate('checkedInBy', 'name')
    .sort({ checkInTime: -1, registeredAt: -1 });

  const totalRegistered = records.length;
  const totalAttended = records.filter((r) => r.status === 'attended').length;

  res.json({
    success: true,
    data: {
      summary: {
        totalRegistered,
        totalAttended,
        pending: totalRegistered - totalAttended,
        attendanceRate: totalRegistered > 0 ? Math.round((totalAttended / totalRegistered) * 100) : 0,
      },
      records,
    },
  });
});

module.exports = { scanTicket, getEventAttendance };
