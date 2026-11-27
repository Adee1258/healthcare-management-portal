const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/apiResponse');
const { sendEmail, emailTemplates } = require('../utils/email');

// @desc    Book appointment
// @route   POST /api/appointments
// @access  Private (Patient)
const bookAppointment = async (req, res) => {
  try {
    const { doctorId, date, timeSlot, type, reason, symptoms } = req.body;

    const doctorProfile = await Doctor.findById(doctorId)
      .populate('user', 'firstName lastName email');

    if (!doctorProfile) {
      return errorResponse(res, 'Doctor not found', 404);
    }

    if (doctorProfile.approvalStatus !== 'approved') {
      return errorResponse(res, 'Doctor is not available for appointments', 400);
    }

    if (!doctorProfile.isAcceptingPatients) {
      return errorResponse(res, 'Doctor is not accepting patients currently', 400);
    }

    // Check for double booking
    const appointmentDate = new Date(date);
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const existingAppointment = await Appointment.findOne({
      doctor: doctorProfile.user._id,
      date: { $gte: startOfDay, $lte: endOfDay },
      timeSlot,
      status: { $nin: ['cancelled'] },
    });

    if (existingAppointment) {
      return errorResponse(res, 'This time slot is already booked. Please choose another time.', 409);
    }

    // Check patient doesn't have same-day same-doctor appointment
    const patientExistingAppt = await Appointment.findOne({
      patient: req.user._id,
      doctor: doctorProfile.user._id,
      date: { $gte: startOfDay, $lte: endOfDay },
      status: { $nin: ['cancelled'] },
    });

    if (patientExistingAppt) {
      return errorResponse(res, 'You already have an appointment with this doctor on this day', 409);
    }

    const patientProfile = await Patient.findOne({ user: req.user._id });

    const appointment = await Appointment.create({
      patient: req.user._id,
      doctor: doctorProfile.user._id,
      doctorProfile: doctorProfile._id,
      patientProfile: patientProfile?._id,
      date: appointmentDate,
      timeSlot,
      type: type || 'in-person',
      reason,
      symptoms: symptoms || [],
      fee: doctorProfile.consultationFee,
      status: 'pending',
    });

    // Update doctor's total appointments
    await Doctor.findByIdAndUpdate(doctorId, { $inc: { totalAppointments: 1 } });
    if (patientProfile) {
      await Patient.findByIdAndUpdate(patientProfile._id, { $inc: { totalAppointments: 1 } });
    }

    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate('patient', 'firstName lastName email phone')
      .populate('doctor', 'firstName lastName email phone')
      .populate('doctorProfile', 'specialization consultationFee hospital');

    // Notifications
    await Notification.create({
      recipient: req.user._id,
      type: 'appointment_booked',
      title: 'Appointment Booked',
      message: `Your appointment with Dr. ${doctorProfile.user.firstName} ${doctorProfile.user.lastName} on ${new Date(date).toLocaleDateString()} at ${timeSlot} has been booked.`,
      data: { appointmentId: appointment._id },
      link: `/appointments/${appointment._id}`,
    });

    await Notification.create({
      recipient: doctorProfile.user._id,
      sender: req.user._id,
      type: 'appointment_booked',
      title: 'New Appointment',
      message: `${req.user.firstName} ${req.user.lastName} booked an appointment on ${new Date(date).toLocaleDateString()} at ${timeSlot}.`,
      data: { appointmentId: appointment._id },
      link: `/doctor/appointments/${appointment._id}`,
      priority: 'high',
    });

    // Send emails
    const patientUser = await User.findById(req.user._id);
    const emailTemplate = emailTemplates.appointmentConfirmation(
      populatedAppointment,
      patientUser,
      doctorProfile.user
    );
    sendEmail({ to: patientUser.email, ...emailTemplate }).catch(console.error);

    const doctorEmailTemplate = emailTemplates.newAppointmentDoctor(
      populatedAppointment,
      patientUser,
      doctorProfile.user
    );
    sendEmail({ to: doctorProfile.user.email, ...doctorEmailTemplate }).catch(console.error);

    return successResponse(res, populatedAppointment, 'Appointment booked successfully', 201);
  } catch (error) {
    console.error('Book appointment error:', error);
    if (error.code === 11000) {
      return errorResponse(res, 'This time slot is already booked', 409);
    }
    return errorResponse(res, 'Failed to book appointment', 500);
  }
};

// @desc    Get appointments (role-based)
// @route   GET /api/appointments
// @access  Private
const getAppointments = async (req, res) => {
  try {
    const {
      status,
      page = 1,
      limit = 10,
      startDate,
      endDate,
      sortBy = 'date',
      order = 'desc',
    } = req.query;

    let query = {};

    if (req.user.role === 'patient') {
      query.patient = req.user._id;
    } else if (req.user.role === 'doctor') {
      query.doctor = req.user._id;
    }
    // admin can see all

    if (status) query.status = status;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const sortOptions = {};
    sortOptions[sortBy] = order === 'asc' ? 1 : -1;

    const [appointments, total] = await Promise.all([
      Appointment.find(query)
        .populate('patient', 'firstName lastName email phone avatar')
        .populate('doctor', 'firstName lastName email phone avatar')
        .populate('doctorProfile', 'specialization consultationFee hospital address averageRating')
        .populate('patientProfile', 'dateOfBirth gender bloodGroup')
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNum),
      Appointment.countDocuments(query),
    ]);

    return paginatedResponse(res, appointments, {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    });
  } catch (error) {
    return errorResponse(res, 'Failed to fetch appointments', 500);
  }
};

// @desc    Get single appointment
// @route   GET /api/appointments/:id
// @access  Private
const getAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patient', 'firstName lastName email phone avatar')
      .populate('doctor', 'firstName lastName email phone avatar')
      .populate('doctorProfile', 'specialization consultationFee hospital address averageRating bio')
      .populate('patientProfile');

    if (!appointment) {
      return errorResponse(res, 'Appointment not found', 404);
    }

    // Access control
    if (
      req.user.role !== 'admin' &&
      appointment.patient._id.toString() !== req.user._id.toString() &&
      appointment.doctor._id.toString() !== req.user._id.toString()
    ) {
      return errorResponse(res, 'Not authorized', 403);
    }

    return successResponse(res, appointment);
  } catch (error) {
    return errorResponse(res, 'Failed to fetch appointment', 500);
  }
};

// @desc    Update appointment status
// @route   PUT /api/appointments/:id
// @access  Private
const updateAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patient', 'firstName lastName email')
      .populate('doctor', 'firstName lastName email');

    if (!appointment) {
      return errorResponse(res, 'Appointment not found', 404);
    }

    // Access control
    const isDoctor = appointment.doctor._id.toString() === req.user._id.toString();
    const isPatient = appointment.patient._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isDoctor && !isPatient && !isAdmin) {
      return errorResponse(res, 'Not authorized', 403);
    }

    const { status, cancellationReason, doctorNotes, diagnosis, prescription, followUpRequired, followUpDate } = req.body;

    // Business rules
    if (status === 'cancelled') {
      if (!isAdmin && !isDoctor && !isPatient) {
        return errorResponse(res, 'Not authorized to cancel', 403);
      }
      appointment.cancelledBy = req.user._id;
      appointment.cancelledAt = new Date();
      appointment.cancellationReason = cancellationReason || '';
    }

    if (status === 'confirmed' && !isDoctor && !isAdmin) {
      return errorResponse(res, 'Only doctors can confirm appointments', 403);
    }

    if (status === 'completed' && !isDoctor && !isAdmin) {
      return errorResponse(res, 'Only doctors can complete appointments', 403);
    }

    if (status) appointment.status = status;
    if (doctorNotes !== undefined) appointment.doctorNotes = doctorNotes;
    if (diagnosis !== undefined) appointment.diagnosis = diagnosis;
    if (prescription !== undefined) appointment.prescription = prescription;
    if (followUpRequired !== undefined) appointment.followUpRequired = followUpRequired;
    if (followUpDate !== undefined) appointment.followUpDate = followUpDate;
    if (status === 'confirmed') appointment.confirmedAt = new Date();
    if (status === 'completed') appointment.completedAt = new Date();

    await appointment.save();

    // Send notifications
    if (status === 'confirmed') {
      await Notification.create({
        recipient: appointment.patient._id,
        sender: req.user._id,
        type: 'appointment_confirmed',
        title: 'Appointment Confirmed',
        message: `Your appointment with Dr. ${appointment.doctor.firstName} ${appointment.doctor.lastName} has been confirmed.`,
        data: { appointmentId: appointment._id },
        link: `/appointments/${appointment._id}`,
      });
    }

    if (status === 'cancelled') {
      const notifRecipient = isPatient ? appointment.doctor._id : appointment.patient._id;
      const notifName = isPatient
        ? `${appointment.patient.firstName} ${appointment.patient.lastName}`
        : `Dr. ${appointment.doctor.firstName} ${appointment.doctor.lastName}`;

      await Notification.create({
        recipient: notifRecipient,
        sender: req.user._id,
        type: 'appointment_cancelled',
        title: 'Appointment Cancelled',
        message: `Appointment on ${new Date(appointment.date).toLocaleDateString()} at ${appointment.timeSlot} has been cancelled.`,
        data: { appointmentId: appointment._id },
        priority: 'high',
      });
    }

    if (status === 'completed') {
      await Notification.create({
        recipient: appointment.patient._id,
        type: 'appointment_completed',
        title: 'Appointment Completed',
        message: `Your appointment with Dr. ${appointment.doctor.firstName} ${appointment.doctor.lastName} has been completed. Please leave a review.`,
        data: { appointmentId: appointment._id },
        link: `/appointments/${appointment._id}/review`,
      });
    }

    const updatedAppointment = await Appointment.findById(appointment._id)
      .populate('patient', 'firstName lastName email phone avatar')
      .populate('doctor', 'firstName lastName email phone avatar')
      .populate('doctorProfile', 'specialization consultationFee hospital');

    return successResponse(res, updatedAppointment, 'Appointment updated');
  } catch (error) {
    console.error('Update appointment error:', error);
    return errorResponse(res, 'Failed to update appointment', 500);
  }
};

// @desc    Cancel appointment
// @route   DELETE /api/appointments/:id
// @access  Private
const cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return errorResponse(res, 'Appointment not found', 404);
    }

    if (
      appointment.patient.toString() !== req.user._id.toString() &&
      appointment.doctor.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return errorResponse(res, 'Not authorized', 403);
    }

    if (appointment.status === 'completed') {
      return errorResponse(res, 'Cannot cancel a completed appointment', 400);
    }

    appointment.status = 'cancelled';
    appointment.cancelledBy = req.user._id;
    appointment.cancelledAt = new Date();
    appointment.cancellationReason = req.body.reason || '';
    await appointment.save();

    // Return populated appointment so frontend list doesn't break
    const populated = await Appointment.findById(appointment._id)
      .populate('patient', 'firstName lastName email phone avatar')
      .populate('doctor', 'firstName lastName email phone avatar')
      .populate('doctorProfile', 'specialization consultationFee hospital');

    return successResponse(res, populated, 'Appointment cancelled');
  } catch (error) {
    return errorResponse(res, 'Failed to cancel appointment', 500);
  }
};

// @desc    Get today's appointments for doctor
// @route   GET /api/appointments/doctor/today
// @access  Private (Doctor)
const getTodayAppointments = async (req, res) => {
  try {
    const today = new Date();
    const startOfDay = new Date(today);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(today);
    endOfDay.setHours(23, 59, 59, 999);

    const appointments = await Appointment.find({
      doctor: req.user._id,
      date: { $gte: startOfDay, $lte: endOfDay },
      status: { $nin: ['cancelled'] },
    })
      .populate('patient', 'firstName lastName email phone avatar')
      .populate('patientProfile', 'dateOfBirth gender bloodGroup')
      .sort({ timeSlot: 1 });

    return successResponse(res, appointments);
  } catch (error) {
    return errorResponse(res, 'Failed to fetch today appointments', 500);
  }
};

// @desc    Get upcoming appointments
// @route   GET /api/appointments/upcoming
// @access  Private
const getUpcomingAppointments = async (req, res) => {
  try {
    const query = {
      date: { $gte: new Date() },
      status: { $in: ['pending', 'confirmed'] },
    };

    if (req.user.role === 'patient') query.patient = req.user._id;
    if (req.user.role === 'doctor') query.doctor = req.user._id;

    const appointments = await Appointment.find(query)
      .populate('patient', 'firstName lastName email phone avatar')
      .populate('doctor', 'firstName lastName email phone avatar')
      .populate('doctorProfile', 'specialization consultationFee hospital')
      .sort({ date: 1, timeSlot: 1 })
      .limit(10);

    return successResponse(res, appointments);
  } catch (error) {
    return errorResponse(res, 'Failed to fetch upcoming appointments', 500);
  }
};

module.exports = {
  bookAppointment,
  getAppointments,
  getAppointment,
  updateAppointment,
  cancelAppointment,
  getTodayAppointments,
  getUpcomingAppointments,
};
