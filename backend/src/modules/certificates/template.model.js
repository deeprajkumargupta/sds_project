const mongoose = require('mongoose');

const fieldConfigSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      enum: ['studentName', 'eventName', 'eventDate', 'certificateId', 'issueDate', 'collegeName'],
      required: true,
    },
    label: { type: String, required: true },
    x: { type: Number, required: true, min: 0, max: 1 }, // Normalized 0..1 from left
    y: { type: Number, required: true, min: 0, max: 1 }, // Normalized 0..1 from top
    fontSize: { type: Number, default: 28, min: 8, max: 120 },
    fontFamily: { type: String, default: 'Helvetica' },
    fontWeight: { type: String, enum: ['normal', 'bold'], default: 'bold' },
    color: { type: String, default: '#1e293b' },
    align: { type: String, enum: ['left', 'center', 'right'], default: 'center' },
  },
  { _id: false }
);

const qrConfigSchema = new mongoose.Schema(
  {
    enabled: { type: Boolean, default: true },
    x: { type: Number, default: 0.85, min: 0, max: 1 }, // Normalized 0..1
    y: { type: Number, default: 0.78, min: 0, max: 1 },
    size: { type: Number, default: 0.12, min: 0.04, max: 0.35 }, // Normalized fraction of page width
  },
  { _id: false }
);

const certificateTemplateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', default: null },
    templateFileUrl: { type: String, required: true },
    templateLocalPath: { type: String, default: '' },
    templateFileType: { type: String, enum: ['png', 'jpg', 'jpeg', 'pdf'], required: true },
    fieldConfigurations: {
      type: [fieldConfigSchema],
      default: [
        { key: 'studentName', label: '{{studentName}}', x: 0.5, y: 0.44, fontSize: 34, fontFamily: 'Helvetica', fontWeight: 'bold', color: '#0f172a', align: 'center' },
        { key: 'eventName', label: '{{eventName}}', x: 0.5, y: 0.56, fontSize: 22, fontFamily: 'Helvetica', fontWeight: 'bold', color: '#3730a3', align: 'center' },
        { key: 'eventDate', label: '{{eventDate}}', x: 0.5, y: 0.64, fontSize: 15, fontFamily: 'Helvetica', fontWeight: 'normal', color: '#475569', align: 'center' },
        { key: 'collegeName', label: '{{collegeName}}', x: 0.5, y: 0.24, fontSize: 18, fontFamily: 'Helvetica', fontWeight: 'bold', color: '#1e3a8a', align: 'center' },
        { key: 'certificateId', label: '{{certificateId}}', x: 0.18, y: 0.88, fontSize: 11, fontFamily: 'Helvetica', fontWeight: 'normal', color: '#64748b', align: 'left' },
        { key: 'issueDate', label: '{{issueDate}}', x: 0.5, y: 0.88, fontSize: 11, fontFamily: 'Helvetica', fontWeight: 'normal', color: '#64748b', align: 'center' },
      ],
    },
    qrConfiguration: { type: qrConfigSchema, default: () => ({}) },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CertificateTemplate', certificateTemplateSchema);
