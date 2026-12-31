const { body } = require('express-validator');

const createTemplateRules = [
  body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Template name is required'),
];

const generateCertificatesRules = [
  body('templateId').isMongoId().withMessage('A valid templateId is required'),
  body('studentIds').optional().isArray().withMessage('studentIds must be an array'),
];

module.exports = { createTemplateRules, generateCertificatesRules };
