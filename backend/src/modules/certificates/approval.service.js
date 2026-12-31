const Certificate = require('./certificate.model');
const Notification = require('../notifications/notification.model');
const ApiError = require('../../utils/ApiError');

const approveCertificate = async (certId, adminId) => {
  const cert = await Certificate.findById(certId);
  if (!cert) throw new ApiError(404, 'Certificate not found.');
  if (!['generated', 'pending_approval', 'rejected'].includes(cert.status)) {
    throw new ApiError(400, `Cannot approve a certificate with status "${cert.status}".`);
  }

  cert.status = 'published';
  cert.approvedBy = adminId;
  cert.approvedAt = new Date();
  cert.publishedAt = new Date();
  await cert.save();

  await Notification.create({
    userId: cert.studentId,
    eventId: cert.eventId,
    title: 'Certificate Published!',
    message: `Your certificate (${cert.certificateId}) has been approved and is ready to download.`,
    type: 'certificate',
  });

  return cert;
};

const rejectCertificate = async (certId, adminId) => {
  const cert = await Certificate.findById(certId);
  if (!cert) throw new ApiError(404, 'Certificate not found.');
  cert.status = 'rejected';
  cert.approvedBy = adminId;
  cert.approvedAt = new Date();
  await cert.save();
  return cert;
};

const publishCertificate = async (certId, adminId) => {
  const cert = await Certificate.findById(certId);
  if (!cert) throw new ApiError(404, 'Certificate not found.');
  if (cert.status === 'rejected' || cert.status === 'revoked') {
    throw new ApiError(400, `Cannot publish a ${cert.status} certificate.`);
  }
  cert.status = 'published';
  if (!cert.approvedBy) {
    cert.approvedBy = adminId;
    cert.approvedAt = new Date();
  }
  cert.publishedAt = new Date();
  await cert.save();
  return cert;
};

const revokeCertificate = async (certId) => {
  const cert = await Certificate.findById(certId);
  if (!cert) throw new ApiError(404, 'Certificate not found.');
  cert.status = 'revoked';
  cert.revokedAt = new Date();
  await cert.save();
  return cert;
};

module.exports = {
  approveCertificate,
  rejectCertificate,
  publishCertificate,
  revokeCertificate,
};
