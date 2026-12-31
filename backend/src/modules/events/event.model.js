const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Event title is required'], trim: true, maxlength: 140 },
    description: { type: String, required: [true, 'Description is required'], trim: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true },
    venue: { type: String, required: [true, 'Venue is required'], trim: true, maxlength: 160 },
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    registrationDeadline: { type: Date, required: true },
    maxSeats: { type: Number, required: true, min: 1 },
    registeredCount: { type: Number, default: 0, min: 0 },
    fee: { type: Number, default: 0, min: 0 },
    banner: { type: String, trim: true, default: '' },
    gallery: [{ type: String, trim: true }],
    organizerName: { type: String, trim: true, default: 'College Event Committee' },
    organizerEmail: { type: String, trim: true, default: '' },
    isFeatured: { type: Boolean, default: false },
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    ratingsCount: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ['draft', 'published', 'completed', 'cancelled'],
      default: 'draft',
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

eventSchema.index({ status: 1, startTime: 1 });
eventSchema.index({ category: 1, status: 1 });
eventSchema.index({ title: 'text', description: 'text', venue: 'text' });

module.exports = mongoose.model('Event', eventSchema);
