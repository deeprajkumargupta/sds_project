const { body } = require('express-validator');

const createEventRules = [
  body('title').trim().isLength({ min: 3, max: 140 }).withMessage('Title must be 3-140 characters'),
  body('description').trim().isLength({ min: 10 }).withMessage('Description must be at least 10 characters'),
  body('category').isMongoId().withMessage('Valid category ID is required'),
  body('venue').trim().notEmpty().withMessage('Venue is required'),
  body('startTime').isISO8601().withMessage('Valid start time is required'),
  body('endTime').isISO8601().withMessage('Valid end time is required'),
  body('registrationDeadline').isISO8601().withMessage('Valid registration deadline is required'),
  body('maxSeats').isInt({ min: 1 }).withMessage('Max seats must be at least 1'),
  body('fee').optional().isFloat({ min: 0 }).withMessage('Fee cannot be negative'),
  body('status').optional().isIn(['draft', 'published', 'completed', 'cancelled']),
];

const updateStatusRules = [
  body('status')
    .isIn(['draft', 'published', 'completed', 'cancelled'])
    .withMessage('Invalid event status'),
];

const categoryRules = [
  body('name').trim().isLength({ min: 2, max: 60 }).withMessage('Category name must be 2-60 characters'),
  body('description').optional().trim().isLength({ max: 250 }),
  body('color').optional().trim().isLength({ max: 20 }),
];

module.exports = { createEventRules, updateStatusRules, categoryRules };
