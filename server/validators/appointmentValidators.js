const { body, param } = require('express-validator');

const bookAppointmentValidation = [
  body('doctorId')
    .notEmpty().withMessage('Doctor ID is required')
    .isMongoId().withMessage('Invalid doctor ID'),
  body('date')
    .notEmpty().withMessage('Appointment date is required')
    .isISO8601().withMessage('Invalid date format')
    .custom((value) => {
      const date = new Date(value);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (date < today) {
        throw new Error('Appointment date cannot be in the past');
      }
      return true;
    }),
  body('timeSlot')
    .notEmpty().withMessage('Time slot is required')
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Time slot must be in HH:MM format'),
  body('type')
    .optional()
    .isIn(['in-person', 'video', 'phone']).withMessage('Invalid appointment type'),
  body('reason')
    .optional()
    .isLength({ max: 500 }).withMessage('Reason cannot exceed 500 characters'),
];

const updateAppointmentValidation = [
  body('status')
    .optional()
    .isIn(['pending', 'confirmed', 'cancelled', 'completed', 'no-show'])
    .withMessage('Invalid status'),
  body('cancellationReason')
    .optional()
    .isLength({ max: 500 }).withMessage('Cancellation reason cannot exceed 500 characters'),
  body('doctorNotes')
    .optional()
    .isLength({ max: 2000 }).withMessage('Doctor notes cannot exceed 2000 characters'),
  body('diagnosis')
    .optional()
    .isLength({ max: 1000 }).withMessage('Diagnosis cannot exceed 1000 characters'),
];

module.exports = { bookAppointmentValidation, updateAppointmentValidation };
