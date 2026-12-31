const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema(
  {
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true, default: '', maxlength: 1000 },
  },
  { timestamps: true }
);

feedbackSchema.index({ eventId: 1, studentId: 1 }, { unique: true });

module.exports = mongoose.model('Feedback', feedbackSchema);
