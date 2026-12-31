const crypto = require('crypto');
const mongoose = require('mongoose');
const QRCode = require('qrcode');
const Event = require('../events/event.model');
const Registration = require('./registration.model');
const Notification = require('../notifications/notification.model');
const ApiError = require('../../utils/ApiError');

const generateTicketId = () => `TKT-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;

const generateTicketQr = async (ticketId) => QRCode.toDataURL(ticketId, { width: 260, margin: 2 });

/**
 * Registers a student using a MongoDB transaction when supported (replica set / Atlas).
 * Falls back safely to an atomic conditional update ($expr: $lt registeredCount < maxSeats)
 * on standalone local MongoDB instances where transactions are unsupported.
 */
const registerForEvent = async (eventId, studentId) => {
  const session = await mongoose.startSession();
  try {
    let registration;
    let event;

    try {
      await session.withTransaction(async () => {
        event = await Event.findById(eventId).session(session);
        if (!event) throw new ApiError(404, 'Event not found.');
        if (event.status !== 'published') {
          throw new ApiError(400, 'Registrations are only open for published events.');
        }
        if (new Date() > new Date(event.registrationDeadline)) {
          throw new ApiError(400, 'The registration deadline for this event has passed.');
        }

        const existing = await Registration.findOne({
          eventId,
          studentId,
          status: { $in: ['registered', 'attended'] },
        }).session(session);
        if (existing) {
          throw new ApiError(409, 'You are already registered for this event.');
        }

        const updatedEvent = await Event.findOneAndUpdate(
          { _id: eventId, status: 'published', $expr: { $lt: ['$registeredCount', '$maxSeats'] } },
          { $inc: { registeredCount: 1 } },
          { new: true, session }
        );
        if (!updatedEvent) {
          throw new ApiError(400, 'Sorry, this event is already full.');
        }

        const ticketId = generateTicketId();
        const [created] = await Registration.create(
          [{ eventId, studentId, ticketId, status: 'registered', registeredAt: new Date() }],
          { session }
        );
        registration = created;
        event = updatedEvent;

        await Notification.create(
          [
            {
              userId: studentId,
              eventId: event._id,
              title: 'Registration Confirmed',
              message: `You are registered for "${event.title}". Your ticket ID is ${ticketId}.`,
              type: 'registration',
            },
          ],
          { session }
        );
      });
    } catch (txErr) {
      // Standalone MongoDB does not support multi-document transactions (code 20 / IllegalOperation)
      const isTxUnsupported =
        txErr.message &&
        (txErr.message.includes('Transaction numbers are only allowed') ||
          txErr.message.includes('replica set'));

      if (!isTxUnsupported) throw txErr;

      // Safe atomic fallback for standalone MongoDB
      event = await Event.findById(eventId);
      if (!event) throw new ApiError(404, 'Event not found.');
      if (event.status !== 'published') {
        throw new ApiError(400, 'Registrations are only open for published events.');
      }
      if (new Date() > new Date(event.registrationDeadline)) {
        throw new ApiError(400, 'The registration deadline for this event has passed.');
      }

      const existing = await Registration.findOne({
        eventId,
        studentId,
        status: { $in: ['registered', 'attended'] },
      });
      if (existing) {
        throw new ApiError(409, 'You are already registered for this event.');
      }

      const updatedEvent = await Event.findOneAndUpdate(
        { _id: eventId, status: 'published', $expr: { $lt: ['$registeredCount', '$maxSeats'] } },
        { $inc: { registeredCount: 1 } },
        { new: true }
      );
      if (!updatedEvent) {
        throw new ApiError(400, 'Sorry, this event is already full.');
      }

      try {
        const ticketId = generateTicketId();
        registration = await Registration.create({
          eventId,
          studentId,
          ticketId,
          status: 'registered',
          registeredAt: new Date(),
        });
        event = updatedEvent;

        await Notification.create({
          userId: studentId,
          eventId: event._id,
          title: 'Registration Confirmed',
          message: `You are registered for "${event.title}". Your ticket ID is ${ticketId}.`,
          type: 'registration',
        });
      } catch (createErr) {
        // Roll back the incremented seat count if creating the registration failed
        await Event.findByIdAndUpdate(eventId, { $inc: { registeredCount: -1 } });
        throw createErr;
      }
    }

    const qrDataUrl = await generateTicketQr(registration.ticketId);
    return { registration, qrDataUrl, event };
  } finally {
    session.endSession();
  }
};

const cancelRegistration = async (registrationId, studentId) => {
  const reg = await Registration.findById(registrationId).populate('eventId');
  if (!reg) throw new ApiError(404, 'Registration not found.');
  if (String(reg.studentId) !== String(studentId)) {
    throw new ApiError(403, 'You can only cancel your own registration.');
  }
  if (reg.status === 'cancelled') {
    throw new ApiError(400, 'This registration is already cancelled.');
  }
  if (reg.status === 'attended') {
    throw new ApiError(400, 'Attended registrations cannot be cancelled.');
  }
  if (reg.eventId && new Date() >= new Date(reg.eventId.startTime)) {
    throw new ApiError(400, 'Registrations cannot be cancelled after the event has started.');
  }

  reg.status = 'cancelled';
  await reg.save();

  await Event.findOneAndUpdate(
    { _id: reg.eventId._id, registeredCount: { $gt: 0 } },
    { $inc: { registeredCount: -1 } }
  );

  await Notification.create({
    userId: studentId,
    eventId: reg.eventId._id,
    title: 'Registration Cancelled',
    message: `Your registration for "${reg.eventId.title}" has been cancelled.`,
    type: 'registration',
  });

  return reg;
};

module.exports = { registerForEvent, cancelRegistration, generateTicketQr };
