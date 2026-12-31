const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema(
  {
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    ticketId: { type: String, required: true, unique: true, index: true },
    status: {
      type: String,
      enum: ['registered', 'attended', 'cancelled'],
      default: 'registered',
    },
    registeredAt: { type: Date, default: Date.now },
    checkInTime: { type: Date, default: null },
    checkedInBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

// Prevent duplicate ACTIVE registrations for the same student and event
registrationSchema.index(
  { eventId: 1, studentId: 1 },
  { unique: true, partialFilterExpression: { status: { $in: ['registered', 'attended'] } } }
);
registrationSchema.index({ studentId: 1, status: 1 });
registrationSchema.index({ eventId: 1, status: 1 });

module.exports = mongoose.model('Registration', registrationSchema);
