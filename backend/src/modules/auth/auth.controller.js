const jwt = require('jsonwebtoken');
const env = require('../../config/env');
const User = require('../users/user.model');
const College = require('../users/college.model');
const ApiError = require('../../utils/ApiError');
const asyncHandler = require('../../utils/asyncHandler');

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });

// Public signup ONLY creates student accounts. Role injection is strictly ignored.
const register = asyncHandler(async (req, res) => {
  const { name, email, password, department, yearOfStudy, rollNumber, phone, collegeId } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  let resolvedCollegeId = collegeId;
  if (!resolvedCollegeId) {
    const defaultCollege = await College.findOne().sort({ createdAt: 1 });
    if (defaultCollege) resolvedCollegeId = defaultCollege._id;
  }

  const user = await User.create({
    name,
    email,
    password,
    role: 'student',
    collegeId: resolvedCollegeId,
    department: department || '',
    yearOfStudy: yearOfStudy || '',
    rollNumber: rollNumber || '',
    phone: phone || '',
  });

  const populated = await User.findById(user._id).select('-password').populate('collegeId', 'name code city');
  const token = signToken(user);

  res.status(201).json({
    success: true,
    message: 'Student account created successfully',
    data: { token, user: populated },
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password').populate('collegeId', 'name code city');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password.');
  }
  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Contact the administrator.');
  }

  const token = signToken(user);
  res.json({
    success: true,
    message: 'Login successful',
    data: { token, user: user.toSafeObject() },
  });
});

const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('-password').populate('collegeId', 'name code city');
  res.json({ success: true, data: user });
});

module.exports = { register, login, getMe };
