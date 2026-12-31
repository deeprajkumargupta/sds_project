const { body } = require('express-validator');

const scanRules = [
  body('ticketId').trim().notEmpty().withMessage('Ticket ID is required'),
  body('eventId').isMongoId().withMessage('Valid event ID is required'),
];

module.exports = { scanRules };
