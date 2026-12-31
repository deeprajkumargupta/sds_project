const express = require('express');
const { protect, authorize } = require('../../middleware/auth.middleware');
const {
  register,
  getMyRegistrations,
  getEventRegistrations,
  cancel,
} = require('./registration.controller');

const router = express.Router();

router.post('/:eventId', protect, authorize('student'), register);
router.get('/my', protect, authorize('student'), getMyRegistrations);
router.get('/event/:eventId', protect, authorize('admin'), getEventRegistrations);
router.patch('/:id/cancel', protect, authorize('student'), cancel);

module.exports = router;
