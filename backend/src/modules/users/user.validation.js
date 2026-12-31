const { body } = require('express-validator');

const updateProfileRules = [
  body('name').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),
  body('department').optional().trim().isLength({ max: 100 }),
  body('yearOfStudy').optional().trim().isLength({ max: 40 }),
  body('rollNumber').optional().trim().isLength({ max: 40 }),
  body('phone').optional().trim().isLength({ max: 20 }),
];

module.exports = { updateProfileRules };
