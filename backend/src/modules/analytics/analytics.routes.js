const express = require('express');
const { protect, authorize } = require('../../middleware/auth.middleware');
const { getDashboardStats, getReports, exportParticipantsCsv } = require('./analytics.controller');

const router = express.Router();

router.use(protect, authorize('admin'));
router.get('/dashboard', getDashboardStats);
router.get('/reports', getReports);
router.get('/export/:eventId', exportParticipantsCsv);

module.exports = router;
