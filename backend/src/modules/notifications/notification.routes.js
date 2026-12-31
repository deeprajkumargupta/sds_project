const express = require('express');
const { protect } = require('../../middleware/auth.middleware');
const { getMyNotifications, markAsRead, markAllAsRead } = require('./notification.controller');

const router = express.Router();

router.get('/', protect, getMyNotifications);
router.patch('/read-all', protect, markAllAsRead);
router.patch('/:id/read', protect, markAsRead);

module.exports = router;
