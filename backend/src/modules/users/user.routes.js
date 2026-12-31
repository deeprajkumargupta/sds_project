const express = require('express');
const { protect, authorize } = require('../../middleware/auth.middleware');
const validate = require('../../middleware/validate.middleware');
const { updateProfileRules } = require('./user.validation');
const { updateProfile, listUsers, toggleUserStatus, getColleges } = require('./user.controller');

const router = express.Router();

router.get('/colleges', getColleges);
router.put('/profile', protect, updateProfileRules, validate, updateProfile);

router.get('/', protect, authorize('admin'), listUsers);
router.patch('/:id/toggle-status', protect, authorize('admin'), toggleUserStatus);

module.exports = router;
