const Event = require('./event.model');
const Category = require('./category.model');
const College = require('../users/college.model');
const Registration = require('../registrations/registration.model');
const { cloudinary, isConfigured } = require('../../config/cloudinary');
const ApiError = require('../../utils/ApiError');
const asyncHandler = require('../../utils/asyncHandler');

const uploadImageIfPresent = async (file) => {
  if (!file) return null;
  if (isConfigured) {
    const result = await cloudinary.uploader.upload(file.path, {
      folder: 'college-event-hub/events',
    });
    return result.secure_url;
  }
  return `/uploads/events/${file.filename}`;
};

const getEvents = asyncHandler(async (req, res) => {
  const { search, category, status, feeType, dateFrom, dateTo, featured, includeAll } = req.query;
  const query = {};

  const isAdmin = req.user && req.user.role === 'admin';
  if (isAdmin && includeAll === 'true') {
    if (status && ['draft', 'published', 'completed', 'cancelled'].includes(status)) {
      query.status = status;
    }
  } else {
    query.status = status && ['published', 'completed'].includes(status) ? status : { $in: ['published', 'completed'] };
  }

  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { venue: { $regex: search, $options: 'i' } },
    ];
  }

  if (category) query.category = category;
  if (feeType === 'free') query.fee = 0;
  if (feeType === 'paid') query.fee = { $gt: 0 };
  if (featured === 'true') query.isFeatured = true;

  if (dateFrom || dateTo) {
    query.startTime = {};
    if (dateFrom) query.startTime.$gte = new Date(dateFrom);
    if (dateTo) query.startTime.$lte = new Date(dateTo);
  }

  const events = await Event.find(query)
    .populate('category', 'name color icon')
    .populate('collegeId', 'name code city')
    .populate('createdBy', 'name email')
    .sort({ startTime: 1 });

  res.json({ success: true, data: events });
});

const getEventById = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id)
    .populate('category', 'name color icon')
    .populate('collegeId', 'name code city')
    .populate('createdBy', 'name email');

  if (!event) throw new ApiError(404, 'Event not found');

  const isAdmin = req.user && req.user.role === 'admin';
  if (event.status === 'draft' && !isAdmin) {
    throw new ApiError(404, 'Event not found');
  }

  let myRegistration = null;
  if (req.user) {
    myRegistration = await Registration.findOne({
      eventId: event._id,
      studentId: req.user._id,
      status: { $ne: 'cancelled' },
    });
  }

  res.json({ success: true, data: { ...event.toObject(), myRegistration } });
});

const createEvent = asyncHandler(async (req, res) => {
  const start = new Date(req.body.startTime);
  const end = new Date(req.body.endTime);
  const deadline = new Date(req.body.registrationDeadline);

  if (end <= start) throw new ApiError(400, 'End time must be after start time.');
  if (deadline > end) throw new ApiError(400, 'Registration deadline must be before the event ends.');

  let collegeId = req.body.collegeId || req.user.collegeId;
  if (!collegeId) {
    const defaultCollege = await College.findOne();
    if (!defaultCollege) throw new ApiError(400, 'No college found. Run seed script first.');
    collegeId = defaultCollege._id;
  }

  const bannerUrl = (await uploadImageIfPresent(req.file)) || req.body.banner || '';

  const event = await Event.create({
    title: req.body.title,
    description: req.body.description,
    category: req.body.category,
    collegeId,
    venue: req.body.venue,
    startTime: start,
    endTime: end,
    registrationDeadline: deadline,
    maxSeats: Number(req.body.maxSeats),
    fee: Number(req.body.fee || 0),
    banner: bannerUrl,
    gallery: req.body.gallery || [],
    organizerName: req.body.organizerName || req.user.name,
    organizerEmail: req.body.organizerEmail || req.user.email,
    isFeatured: Boolean(req.body.isFeatured),
    status: req.body.status || 'draft',
    createdBy: req.user._id,
  });

  const populated = await Event.findById(event._id)
    .populate('category', 'name color icon')
    .populate('collegeId', 'name code city');

  res.status(201).json({ success: true, message: 'Event created successfully', data: populated });
});

const updateEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw new ApiError(404, 'Event not found');

  const updatable = [
    'title',
    'description',
    'category',
    'venue',
    'startTime',
    'endTime',
    'registrationDeadline',
    'maxSeats',
    'fee',
    'banner',
    'gallery',
    'organizerName',
    'organizerEmail',
    'isFeatured',
    'status',
  ];

  updatable.forEach((field) => {
    if (req.body[field] !== undefined) event[field] = req.body[field];
  });

  if (req.file) {
    event.banner = await uploadImageIfPresent(req.file);
  }

  if (event.maxSeats < event.registeredCount) {
    throw new ApiError(400, `maxSeats cannot be less than current registered count (${event.registeredCount}).`);
  }

  await event.save();

  const populated = await Event.findById(event._id)
    .populate('category', 'name color icon')
    .populate('collegeId', 'name code city');

  res.json({ success: true, message: 'Event updated successfully', data: populated });
});

const updateEventStatus = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw new ApiError(404, 'Event not found');

  event.status = req.body.status;
  await event.save();

  res.json({ success: true, message: `Event status updated to ${event.status}`, data: event });
});

const deleteEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw new ApiError(404, 'Event not found');

  const activeRegs = await Registration.countDocuments({
    eventId: event._id,
    status: { $ne: 'cancelled' },
  });
  if (activeRegs > 0 && event.status === 'published') {
    throw new ApiError(400, 'Cannot delete a published event with active registrations. Cancel it instead.');
  }

  await Event.findByIdAndDelete(event._id);
  res.json({ success: true, message: 'Event deleted successfully' });
});

const getCategories = asyncHandler(async (_req, res) => {
  const categories = await Category.find().sort({ name: 1 });
  res.json({ success: true, data: categories });
});

const createCategory = asyncHandler(async (req, res) => {
  const category = await Category.create({
    name: req.body.name,
    description: req.body.description || '',
    color: req.body.color || '#4f46e5',
    icon: req.body.icon || 'Calendar',
    createdBy: req.user._id,
  });
  res.status(201).json({ success: true, message: 'Category created', data: category });
});

const deleteCategory = asyncHandler(async (req, res) => {
  const used = await Event.countDocuments({ category: req.params.id });
  if (used > 0) {
    throw new ApiError(400, `Cannot delete category; it is used by ${used} event(s).`);
  }
  const deleted = await Category.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, 'Category not found');
  res.json({ success: true, message: 'Category deleted' });
});

module.exports = {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  updateEventStatus,
  deleteEvent,
  getCategories,
  createCategory,
  deleteCategory,
};
