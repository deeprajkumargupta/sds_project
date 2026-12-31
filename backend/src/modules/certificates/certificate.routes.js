const express = require('express');
const { protect, authorize } = require('../../middleware/auth.middleware');
const validate = require('../../middleware/validate.middleware');
const { uploadTemplate: uploadTemplateMiddleware } = require('../../config/multer');
const { createTemplateRules, generateCertificatesRules } = require('./certificate.validation');
const {
  uploadTemplate,
  getTemplates,
  editTemplate,
  generateForEvent,
  getEventCertificates,
  approve,
  reject,
  publish,
  revoke,
  getMyCertificates,
  downloadCertificate,
  verify,
} = require('./certificate.controller');

const router = express.Router();

// Public verification endpoint (no login required)
router.get('/verify/:certificateId', verify);

// Student endpoints
router.get('/my', protect, authorize('student'), getMyCertificates);
router.get('/:id/download', protect, downloadCertificate);

// Admin template endpoints
router.post(
  '/templates',
  protect,
  authorize('admin'),
  uploadTemplateMiddleware.single('template'),
  createTemplateRules,
  validate,
  uploadTemplate
);
router.get('/templates', protect, authorize('admin'), getTemplates);
router.put('/templates/:id', protect, authorize('admin'), editTemplate);

// Admin generation & review endpoints
router.post(
  '/generate/:eventId',
  protect,
  authorize('admin'),
  generateCertificatesRules,
  validate,
  generateForEvent
);
router.get('/event/:eventId', protect, authorize('admin'), getEventCertificates);
router.patch('/:id/approve', protect, authorize('admin'), approve);
router.patch('/:id/reject', protect, authorize('admin'), reject);
router.patch('/:id/publish', protect, authorize('admin'), publish);
router.patch('/:id/revoke', protect, authorize('admin'), revoke);

module.exports = router;
