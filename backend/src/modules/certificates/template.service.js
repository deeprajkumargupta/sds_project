const path = require('path');
const CertificateTemplate = require('./template.model');
const { storeFile } = require('./storage.service');
const ApiError = require('../../utils/ApiError');

const createTemplate = async (payload, file, adminId) => {
  if (!file) throw new ApiError(400, 'Please upload a PNG, JPG, or PDF template file.');

  const ext = path.extname(file.originalname).replace('.', '').toLowerCase();
  const allowed = ['png', 'jpg', 'jpeg', 'pdf'];
  if (!allowed.includes(ext)) {
    throw new ApiError(400, 'Unsupported template file type. Use PNG, JPG, or PDF.');
  }

  const stored = await storeFile(
    file.path,
    'college-event-hub/templates',
    ext === 'pdf' ? 'raw' : 'image'
  );

  let fieldConfigurations;
  let qrConfiguration;
  if (payload.fieldConfigurations) {
    fieldConfigurations =
      typeof payload.fieldConfigurations === 'string'
        ? JSON.parse(payload.fieldConfigurations)
        : payload.fieldConfigurations;
  }
  if (payload.qrConfiguration) {
    qrConfiguration =
      typeof payload.qrConfiguration === 'string'
        ? JSON.parse(payload.qrConfiguration)
        : payload.qrConfiguration;
  }

  return CertificateTemplate.create({
    name: payload.name,
    eventId: payload.eventId || null,
    templateFileUrl: stored.url,
    templateLocalPath: stored.localPath,
    templateFileType: ext,
    ...(fieldConfigurations ? { fieldConfigurations } : {}),
    ...(qrConfiguration ? { qrConfiguration } : {}),
    createdBy: adminId,
  });
};

const listTemplates = async () =>
  CertificateTemplate.find()
    .populate('eventId', 'title startTime status')
    .populate('createdBy', 'name')
    .sort({ createdAt: -1 });

const updateTemplate = async (id, payload) => {
  const template = await CertificateTemplate.findById(id);
  if (!template) throw new ApiError(404, 'Certificate template not found.');

  if (payload.name !== undefined) template.name = payload.name;
  if (payload.eventId !== undefined) template.eventId = payload.eventId || null;
  if (payload.fieldConfigurations !== undefined) {
    template.fieldConfigurations = payload.fieldConfigurations;
  }
  if (payload.qrConfiguration !== undefined) {
    template.qrConfiguration = payload.qrConfiguration;
  }

  await template.save();
  return template;
};

module.exports = { createTemplate, listTemplates, updateTemplate };
