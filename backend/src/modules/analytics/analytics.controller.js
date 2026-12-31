const Event = require('../events/event.model');
const User = require('../users/user.model');
const Registration = require('../registrations/registration.model');
const Certificate = require('../certificates/certificate.model');
const { toCsv } = require('../../utils/csv');
const ApiError = require('../../utils/ApiError');
const asyncHandler = require('../../utils/asyncHandler');

const getDashboardStats = asyncHandler(async (_req, res) => {
  const [
    totalEvents,
    publishedEvents,
    completedEvents,
    upcomingEvents,
    totalStudents,
    totalRegistrations,
    totalAttendance,
    publishedCertificates,
  ] = await Promise.all([
    Event.countDocuments(),
    Event.countDocuments({ status: 'published' }),
    Event.countDocuments({ status: 'completed' }),
    Event.countDocuments({ status: 'published', startTime: { $gte: new Date() } }),
    User.countDocuments({ role: 'student' }),
    Registration.countDocuments({ status: { $in: ['registered', 'attended'] } }),
    Registration.countDocuments({ status: 'attended' }),
    Certificate.countDocuments({ status: 'published' }),
  ]);

  const events = await Event.find()
    .populate('category', 'name color')
    .sort({ registeredCount: -1 })
    .limit(8);

  const registrationsByEvent = await Promise.all(
    events.map(async (e) => {
      const attended = await Registration.countDocuments({ eventId: e._id, status: 'attended' });
      return {
        name: e.title.length > 20 ? `${e.title.slice(0, 20)}...` : e.title,
        registered: e.registeredCount,
        attended,
        maxSeats: e.maxSeats,
      };
    })
  );

  const categoryAgg = await Event.aggregate([
    { $lookup: { from: 'categories', localField: 'category', foreignField: '_id', as: 'cat' } },
    { $unwind: '$cat' },
    { $group: { _id: '$cat.name', value: { $sum: 1 }, color: { $first: '$cat.color' } } },
    { $sort: { value: -1 } },
  ]);

  const attendanceOverview = [
    { name: 'Attended', value: totalAttendance },
    { name: 'Pending Check-in', value: Math.max(0, totalRegistrations - totalAttendance) },
  ];

  res.json({
    success: true,
    data: {
      summary: {
        totalEvents,
        publishedEvents,
        completedEvents,
        upcomingEvents,
        totalStudents,
        totalRegistrations,
        totalAttendance,
        publishedCertificates,
      },
      charts: {
        registrationsByEvent,
        categoryDistribution: categoryAgg.map((c) => ({
          name: c._id,
          value: c.value,
          color: c.color || '#4f46e5',
        })),
        attendanceOverview,
      },
    },
  });
});

const getReports = asyncHandler(async (_req, res) => {
  const events = await Event.find().populate('category', 'name').sort({ startTime: -1 });

  const report = await Promise.all(
    events.map(async (e) => {
      const attended = await Registration.countDocuments({ eventId: e._id, status: 'attended' });
      const cancelled = await Registration.countDocuments({ eventId: e._id, status: 'cancelled' });
      return {
        eventId: e._id,
        title: e.title,
        category: e.category?.name || 'Uncategorized',
        status: e.status,
        startTime: e.startTime,
        maxSeats: e.maxSeats,
        registeredCount: e.registeredCount,
        attendedCount: attended,
        cancelledCount: cancelled,
        averageRating: e.averageRating,
        attendanceRate: e.registeredCount > 0 ? Math.round((attended / e.registeredCount) * 100) : 0,
      };
    })
  );

  res.json({ success: true, data: report });
});

const exportParticipantsCsv = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.eventId);
  if (!event) throw new ApiError(404, 'Event not found.');

  const registrations = await Registration.find({ eventId: event._id })
    .populate('studentId', 'name email department yearOfStudy rollNumber phone')
    .sort({ registeredAt: -1 });

  const rows = registrations.map((r) => ({
    ticketId: r.ticketId,
    studentName: r.studentId?.name || 'N/A',
    email: r.studentId?.email || 'N/A',
    department: r.studentId?.department || '',
    yearOfStudy: r.studentId?.yearOfStudy || '',
    rollNumber: r.studentId?.rollNumber || '',
    phone: r.studentId?.phone || '',
    status: r.status,
    registeredAt: r.registeredAt ? new Date(r.registeredAt).toISOString() : '',
    checkInTime: r.checkInTime ? new Date(r.checkInTime).toISOString() : '',
  }));

  const fields = [
    'ticketId',
    'studentName',
    'email',
    'department',
    'yearOfStudy',
    'rollNumber',
    'phone',
    'status',
    'registeredAt',
    'checkInTime',
  ];

  const csv = toCsv(rows, fields);
  const safeSlug = event.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  res.header('Content-Type', 'text/csv');
  res.attachment(`${safeSlug}-participants.csv`);
  res.send(csv);
});

module.exports = { getDashboardStats, getReports, exportParticipantsCsv };
