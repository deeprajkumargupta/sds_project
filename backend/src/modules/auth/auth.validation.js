const { body } = require('express-validator');

const registerRules = [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('department').optional().trim().isLength({ max: 100 }),
  body('yearOfStudy').optional().trim().isLength({ max: 40 }),
  body('rollNumber').optional().trim().isLength({ max: 40 }),
  body('phone').optional().trim().isLength({ max: 20 }),
];

const loginRules = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

module.exports = { registerRules, loginRules };
