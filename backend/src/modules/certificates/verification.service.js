const Certificate = require('./certificate.model');

/**
 * Public certificate verification service.
 * Never returns sensitive student info (email, phone, rollNumber).
 */
const verifyCertificateById = async (certificateId) => {
  const certificate = await Certificate.findOne({ certificateId: certificateId.trim().toUpperCase() })
    .populate({
      path: 'eventId',
      select: 'title startTime collegeId',
      populate: { path: 'collegeId', select: 'name code' },
    });

  if (!certificate) {
    return {
      valid: false,
      statusLabel: 'CERTIFICATE NOT FOUND',
      certificate: null,
    };
  }

  if (certificate.status === 'revoked') {
    return {
      valid: false,
      statusLabel: 'REVOKED CERTIFICATE',
      certificate: {
        certificateId: certificate.certificateId,
        recipientName: certificate.recipientName,
        eventName: certificate.eventId?.title || 'Event',
        collegeName: certificate.eventId?.collegeId?.name || 'College Event Hub',
        issueDate: certificate.publishedAt || certificate.generatedAt,
        status: certificate.status,
        revokedAt: certificate.revokedAt,
      },
    };
  }

  if (certificate.status !== 'published') {
    return {
      valid: false,
      statusLabel: 'CERTIFICATE NOT FOUND',
      certificate: null,
    };
  }

  return {
    valid: true,
    statusLabel: 'VALID CERTIFICATE',
    certificate: {
      certificateId: certificate.certificateId,
      recipientName: certificate.recipientName,
      eventName: certificate.eventId?.title || 'Event',
      eventDate: certificate.eventId?.startTime || null,
      collegeName: certificate.eventId?.collegeId?.name || 'College Event Hub',
      issueDate: certificate.publishedAt || certificate.generatedAt,
      status: certificate.status,
    },
  };
};

module.exports = { verifyCertificateById };
