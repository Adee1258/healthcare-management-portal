const express = require('express');
const router = express.Router();
const {
  bookAppointment,
  getAppointments,
  getAppointment,
  updateAppointment,
  cancelAppointment,
  getTodayAppointments,
  getUpcomingAppointments,
} = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/auth');
const { bookAppointmentValidation, updateAppointmentValidation } = require('../validators/appointmentValidators');
const validate = require('../middleware/validate');

router.use(protect);

router.post('/', authorize('patient'), bookAppointmentValidation, validate, bookAppointment);
router.get('/', getAppointments);
router.get('/upcoming', getUpcomingAppointments);
router.get('/doctor/today', authorize('doctor', 'admin'), getTodayAppointments);
router.get('/:id', getAppointment);
router.put('/:id', updateAppointmentValidation, validate, updateAppointment);
router.delete('/:id', cancelAppointment);

module.exports = router;
