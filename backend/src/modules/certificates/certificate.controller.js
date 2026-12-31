const fs = require('fs');
const Certificate = require('./certificate.model');
const { createTemplate, listTemplates, updateTemplate } = require('./template.service');
const { generateBatchCertificates } = require('./generation.service');
const {
  approveCertificate,
  rejectCertificate,
  publishCertificate,
  revokeCertificate,
} = require('./approval.service');
const { verifyCertificateById } = require('./verification.service');
const asyncHandler = require('../../utils/asyncHandler');
const ApiError = require('../../utils/ApiError');

// Templates
const uploadTemplate = asyncHandler(async (req, res) => {
  const template = await createTemplate(req.body, req.file, req.user._id);
  res.status(201).json({ success: true, message: 'Certificate template uploaded', data: template });
});

const getTemplates = asyncHandler(async (_req, res) => {
  const templates = await listTemplates();
  res.json({ success: true, data: templates });
});

const editTemplate = asyncHandler(async (req, res) => {
  const template = await updateTemplate(req.params.id, req.body);
  res.json({ success: true, message: 'Template updated successfully', data: template });
});

// Generation
const generateForEvent = asyncHandler(async (req, res) => {
  const { templateId, studentIds } = req.body;
  const result = await generateBatchCertificates(req.params.eventId, templateId, studentIds);
  res.status(201).json({
    success: true,
    message: `Generated ${result.generated.length} certificate(s). Skipped ${result.skipped.length}.`,
    data: result,
  });
});

// Admin listing
const getEventCertificates = asyncHandler(async (req, res) => {
  const certs = await Certificate.find({ eventId: req.params.eventId })
    .populate('studentId', 'name email department rollNumber')
    .populate('templateId', 'name')
    .populate('approvedBy', 'name')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: certs });
});

// Approval lifecycle
const approve = asyncHandler(async (req, res) => {
  const cert = await approveCertificate(req.params.id, req.user._id);
  res.json({ success: true, message: 'Certificate approved and published', data: cert });
});

const reject = asyncHandler(async (req, res) => {
  const cert = await rejectCertificate(req.params.id, req.user._id);
  res.json({ success: true, message: 'Certificate rejected', data: cert });
});

const publish = asyncHandler(async (req, res) => {
  const cert = await publishCertificate(req.params.id, req.user._id);
  res.json({ success: true, message: 'Certificate published', data: cert });
});

const revoke = asyncHandler(async (req, res) => {
  const cert = await revokeCertificate(req.params.id);
  res.json({ success: true, message: 'Certificate revoked', data: cert });
});

// Student
const getMyCertificates = asyncHandler(async (req, res) => {
  const certs = await Certificate.find({ studentId: req.user._id, status: 'published' })
    .populate({
      path: 'eventId',
      select: 'title startTime venue category collegeId',
      populate: [
        { path: 'category', select: 'name color' },
        { path: 'collegeId', select: 'name' },
      ],
    })
    .sort({ publishedAt: -1 });

  res.json({ success: true, data: certs });
});

const downloadCertificate = asyncHandler(async (req, res) => {
  const cert = await Certificate.findById(req.params.id);
  if (!cert) throw new ApiError(404, 'Certificate not found.');

  const isOwner = String(cert.studentId) === String(req.user._id);
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'You are not authorized to download this certificate.');
  }
  if (!isAdmin && cert.status !== 'published') {
    throw new ApiError(403, 'This certificate is not published for download.');
  }

  if (cert.localFilePath && fs.existsSync(cert.localFilePath)) {
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${cert.certificateId}.pdf"`);
    return fs.createReadStream(cert.localFilePath).pipe(res);
  }

  if (cert.generatedFileUrl && cert.generatedFileUrl.startsWith('http')) {
    return res.redirect(cert.generatedFileUrl);
  }

  throw new ApiError(404, 'Certificate PDF file not found.');
});

// Public verification
const verify = asyncHandler(async (req, res) => {
  const result = await verifyCertificateById(req.params.certificateId);
  res.json({ success: true, data: result });
});

module.exports = {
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
};
