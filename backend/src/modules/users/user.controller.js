const User = require('./user.model');
const College = require('./college.model');
const asyncHandler = require('../../utils/asyncHandler');
const ApiError = require('../../utils/ApiError');

const updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = ['name', 'department', 'yearOfStudy', 'rollNumber', 'phone', 'avatar'];
  const updates = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  })
    .select('-password')
    .populate('collegeId', 'name code city');

  res.json({ success: true, message: 'Profile updated successfully', data: user });
});

const listUsers = asyncHandler(async (req, res) => {
  const { role, search } = req.query;
  const query = {};
  if (role && ['student', 'admin'].includes(role)) query.role = role;
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { department: { $regex: search, $options: 'i' } },
      { rollNumber: { $regex: search, $options: 'i' } },
    ];
  }

  const users = await User.find(query)
    .select('-password')
    .populate('collegeId', 'name code')
    .sort({ createdAt: -1 });

  res.json({ success: true, data: users });
});

const toggleUserStatus = asyncHandler(async (req, res) => {
  if (req.params.id === String(req.user._id)) {
    throw new ApiError(400, 'You cannot deactivate your own admin account.');
  }
  const user = await User.findById(req.params.id).select('-password');
  if (!user) throw new ApiError(404, 'User not found');

  user.isActive = !user.isActive;
  await user.save();

  res.json({
    success: true,
    message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
    data: user,
  });
});

const getColleges = asyncHandler(async (_req, res) => {
  const colleges = await College.find().sort({ name: 1 });
  res.json({ success: true, data: colleges });
});

module.exports = { updateProfile, listUsers, toggleUserStatus, getColleges };
