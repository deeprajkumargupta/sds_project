const express = require('express');
const { protect, authorize } = require('../../middleware/auth.middleware');
const validate = require('../../middleware/validate.middleware');
const { submitFeedbackRules } = require('./feedback.validation');
const { submitFeedback, getEventFeedback } = require('./feedback.controller');

const router = express.Router();

router.post('/', protect, authorize('student'), submitFeedbackRules, validate, submitFeedback);
router.get('/event/:eventId', getEventFeedback);

module.exports = router;
