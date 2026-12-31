const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema(
  {
    certificateId: { type: String, required: true, unique: true, index: true },
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    templateId: { type: mongoose.Schema.Types.ObjectId, ref: 'CertificateTemplate', required: true },
    recipientName: { type: String, required: true, trim: true },
    generatedFileUrl: { type: String, required: true },
    localFilePath: { type: String, default: '' },
    verificationToken: { type: String, required: true, unique: true },
    status: {
      type: String,
      enum: ['generated', 'pending_approval', 'published', 'rejected', 'revoked'],
      default: 'pending_approval',
    },
    generatedAt: { type: Date, default: Date.now },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    approvedAt: { type: Date, default: null },
    publishedAt: { type: Date, default: null },
    revokedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// Enforce uniqueness for active certificates per student per event
certificateSchema.index(
  { eventId: 1, studentId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ['generated', 'pending_approval', 'published'] },
    },
  }
);
certificateSchema.index({ studentId: 1, status: 1 });
certificateSchema.index({ eventId: 1, status: 1 });

module.exports = mongoose.model('Certificate', certificateSchema);
