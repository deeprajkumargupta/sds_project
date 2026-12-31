const express = require('express');
const { protect, authorize } = require('../../middleware/auth.middleware');
const validate = require('../../middleware/validate.middleware');
const { uploadEventImage } = require('../../config/multer');
const { createEventRules, updateStatusRules, categoryRules } = require('./event.validation');
const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  updateEventStatus,
  deleteEvent,
  getCategories,
  createCategory,
  deleteCategory,
} = require('./event.controller');

const router = express.Router();

// Optional auth helper so admins can see drafts while public users see published
const optionalAuth = (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    return protect(req, res, () => next());
  }
  next();
};

router.get('/categories', getCategories);
router.post('/categories', protect, authorize('admin'), categoryRules, validate, createCategory);
router.delete('/categories/:id', protect, authorize('admin'), deleteCategory);

router.get('/', optionalAuth, getEvents);
router.get('/:id', optionalAuth, getEventById);

router.post('/', protect, authorize('admin'), uploadEventImage.single('banner'), createEventRules, validate, createEvent);
router.put('/:id', protect, authorize('admin'), uploadEventImage.single('banner'), updateEvent);
router.patch('/:id/status', protect, authorize('admin'), updateStatusRules, validate, updateEventStatus);
router.delete('/:id', protect, authorize('admin'), deleteEvent);

module.exports = router;
