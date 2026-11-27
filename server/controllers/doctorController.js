const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/apiResponse');
const { sendEmail, emailTemplates } = require('../utils/email');

// @desc    Get all approved doctors with filters
// @route   GET /api/doctors
// @access  Public
const getDoctors = async (req, res) => {
  try {
    const {
      specialization,
      city,
      minRating,
      maxFee,
      minFee,
      search,
      sortBy = 'averageRating',
      order = 'desc',
      page = 1,
      limit = 10,
      isAcceptingPatients,
    } = req.query;

    const query = { approvalStatus: 'approved' };

    if (specialization) {
      query.specialization = { $regex: specialization, $options: 'i' };
    }
    if (city) {
      query['address.city'] = { $regex: city, $options: 'i' };
    }
    if (minRating) {
      query.averageRating = { $gte: parseFloat(minRating) };
    }
    if (maxFee || minFee) {
      query.consultationFee = {};
      if (minFee) query.consultationFee.$gte = parseFloat(minFee);
      if (maxFee) query.consultationFee.$lte = parseFloat(maxFee);
    }
    if (isAcceptingPatients !== undefined) {
      query.isAcceptingPatients = isAcceptingPatients === 'true';
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const sortOrder = order === 'asc' ? 1 : -1;
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder;

    let doctorQuery = Doctor.find(query)
      .populate('user', 'firstName lastName email phone avatar')
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum);

    // Text search
    if (search) {
      doctorQuery = Doctor.find({
        ...query,
        $or: [
          { specialization: { $regex: search, $options: 'i' } },
          { bio: { $regex: search, $options: 'i' } },
          { hospital: { $regex: search, $options: 'i' } },
        ],
      })
        .populate('user', 'firstName lastName email phone avatar')
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNum);
    }

    const [doctors, total] = await Promise.all([
      doctorQuery,
      Doctor.countDocuments(search
        ? {
            ...query,
            $or: [
              { specialization: { $regex: search, $options: 'i' } },
              { bio: { $regex: search, $options: 'i' } },
              { hospital: { $regex: search, $options: 'i' } },
            ],
          }
        : query),
    ]);

    return paginatedResponse(res, doctors, {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    });
  } catch (error) {
    console.error('getDoctors error:', error);
    return errorResponse(res, 'Failed to fetch doctors', 500);
  }
};

// @desc    Get single doctor
// @route   GET /api/doctors/:id
// @access  Public
const getDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id)
      .populate('user', 'firstName lastName email phone avatar');

    if (!doctor) {
      return errorResponse(res, 'Doctor not found', 404);
    }

    return successResponse(res, doctor);
  } catch (error) {
    return errorResponse(res, 'Failed to fetch doctor', 500);
  }
};

// @desc    Get doctor by user ID
// @route   GET /api/doctors/user/:userId
// @access  Private
const getDoctorByUser = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ user: req.params.userId })
      .populate('user', 'firstName lastName email phone avatar');

    if (!doctor) {
      return errorResponse(res, 'Doctor profile not found', 404);
    }

    return successResponse(res, doctor);
  } catch (error) {
    return errorResponse(res, 'Failed to fetch doctor profile', 500);
  }
};

// @desc    Update doctor profile
// @route   PUT /api/doctors/:id
// @access  Private (Doctor)
const updateDoctorProfile = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return errorResponse(res, 'Doctor not found', 404);
    }

    // Check ownership or admin
    if (doctor.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return errorResponse(res, 'Not authorized to update this profile', 403);
    }

    const allowedFields = [
      'specialization', 'subSpecialization', 'bio', 'consultationFee',
      'experience', 'education', 'workHistory', 'availability', 'languages',
      'hospital', 'address', 'isAcceptingPatients',
    ];

    const updateData = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    const updatedDoctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('user', 'firstName lastName email phone avatar');

    return successResponse(res, updatedDoctor, 'Doctor profile updated');
  } catch (error) {
    console.error('Update doctor error:', error);
    return errorResponse(res, 'Failed to update doctor profile', 500);
  }
};

// @desc    Get all doctors for admin
// @route   GET /api/doctors/admin/all
// @access  Private (Admin)
const getAllDoctorsAdmin = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = status ? { approvalStatus: status } : {};

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const [doctors, total] = await Promise.all([
      Doctor.find(query)
        .populate('user', 'firstName lastName email phone avatar createdAt')
        .populate('approvedBy', 'firstName lastName')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Doctor.countDocuments(query),
    ]);

    return paginatedResponse(res, doctors, {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    });
  } catch (error) {
    return errorResponse(res, 'Failed to fetch doctors', 500);
  }
};

// @desc    Approve or reject doctor
// @route   PUT /api/doctors/:id/approval
// @access  Private (Admin)
const updateDoctorApproval = async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return errorResponse(res, 'Status must be approved or rejected', 400);
    }

    const doctor = await Doctor.findById(req.params.id)
      .populate('user', 'firstName lastName email');

    if (!doctor) {
      return errorResponse(res, 'Doctor not found', 404);
    }

    doctor.approvalStatus = status;
    doctor.approvedBy = req.user._id;
    doctor.approvedAt = new Date();
    if (status === 'rejected' && rejectionReason) {
      doctor.rejectionReason = rejectionReason;
    }
    await doctor.save();

    // Send notification
    const notifMsg = status === 'approved'
      ? 'Your doctor profile has been approved. You can now receive appointments.'
      : `Your doctor profile has been rejected. Reason: ${rejectionReason || 'Not specified'}`;

    await Notification.create({
      recipient: doctor.user._id,
      sender: req.user._id,
      type: status === 'approved' ? 'doctor_approved' : 'doctor_rejected',
      title: status === 'approved' ? 'Profile Approved' : 'Profile Rejected',
      message: notifMsg,
      priority: 'high',
    });

    // Send email
    if (status === 'approved') {
      const emailTemplate = emailTemplates.doctorApproval(doctor.user);
      sendEmail({ to: doctor.user.email, ...emailTemplate }).catch(console.error);
    }

    return successResponse(res, doctor, `Doctor profile ${status}`);
  } catch (error) {
    return errorResponse(res, 'Failed to update approval status', 500);
  }
};

// @desc    Get available time slots for a doctor
// @route   GET /api/doctors/:id/slots
// @access  Public
const getDoctorSlots = async (req, res) => {
  try {
    const { date } = req.query;
    if (!date) {
      return errorResponse(res, 'Date is required', 400);
    }

    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return errorResponse(res, 'Doctor not found', 404);
    }

    const requestedDate = new Date(date);
    const dayName = requestedDate.toLocaleDateString('en-US', { weekday: 'long' });

    const dayAvailability = doctor.availability.find(
      (a) => a.day === dayName && a.isAvailable
    );

    if (!dayAvailability) {
      return successResponse(res, { slots: [], available: false }, 'Doctor not available on this day');
    }

    // Generate time slots
    const slots = generateTimeSlots(
      dayAvailability.startTime,
      dayAvailability.endTime,
      dayAvailability.slotDuration
    );

    // Get booked slots for this day
    const Appointment = require('../models/Appointment');
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const bookedAppointments = await Appointment.find({
      doctor: doctor.user,
      date: { $gte: startOfDay, $lte: endOfDay },
      status: { $nin: ['cancelled'] },
    }).select('timeSlot');

    const bookedSlots = bookedAppointments.map((a) => a.timeSlot);
    const availableSlots = slots.map((slot) => ({
      time: slot,
      isBooked: bookedSlots.includes(slot),
    }));

    return successResponse(res, {
      date,
      dayName,
      slots: availableSlots,
      available: true,
      slotDuration: dayAvailability.slotDuration,
    });
  } catch (error) {
    return errorResponse(res, 'Failed to fetch slots', 500);
  }
};

function generateTimeSlots(startTime, endTime, duration = 30) {
  const slots = [];
  const [startH, startM] = startTime.split(':').map(Number);
  const [endH, endM] = endTime.split(':').map(Number);

  let currentMinutes = startH * 60 + startM;
  const endMinutes = endH * 60 + endM;

  while (currentMinutes + duration <= endMinutes) {
    const h = Math.floor(currentMinutes / 60);
    const m = currentMinutes % 60;
    slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
    currentMinutes += duration;
  }

  return slots;
}

// @desc    Get specializations list
// @route   GET /api/doctors/specializations
// @access  Public
const getSpecializations = async (req, res) => {
  try {
    const specializations = await Doctor.distinct('specialization', { approvalStatus: 'approved' });
    return successResponse(res, specializations.sort());
  } catch (error) {
    return errorResponse(res, 'Failed to fetch specializations', 500);
  }
};

module.exports = {
  getDoctors,
  getDoctor,
  getDoctorByUser,
  updateDoctorProfile,
  getAllDoctorsAdmin,
  updateDoctorApproval,
  getDoctorSlots,
  getSpecializations,
};
