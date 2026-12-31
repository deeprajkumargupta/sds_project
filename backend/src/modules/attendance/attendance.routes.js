const express = require('express');
const { protect, authorize } = require('../../middleware/auth.middleware');
const validate = require('../../middleware/validate.middleware');
const { scanRules } = require('./attendance.validation');
const { scanTicket, getEventAttendance } = require('./attendance.controller');

const router = express.Router();

router.post('/scan', protect, authorize('admin'), scanRules, validate, scanTicket);
router.get('/event/:eventId', protect, authorize('admin'), getEventAttendance);

module.exports = router;
