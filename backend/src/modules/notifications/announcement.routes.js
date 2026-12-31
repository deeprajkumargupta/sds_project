const express = require('express');
const { protect, authorize } = require('../../middleware/auth.middleware');
const { createAnnouncement, getEventAnnouncements } = require('./notification.controller');

const router = express.Router();

router.post('/', protect, authorize('admin'), createAnnouncement);
router.get('/event/:eventId', getEventAnnouncements);

module.exports = router;
