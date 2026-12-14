const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const { successResponse, errorResponse } = require('../utils/apiResponse');

// @desc    Get doctor analytics
// @route   GET /api/analytics/doctor
// @access  Private (Doctor)
const getDoctorAnalytics = async (req, res) => {
  try {
    const doctorId = req.user._id;

    const [
      totalAppointments,
      pendingAppointments,
      confirmedAppointments,
      completedAppointments,
      cancelledAppointments,
    ] = await Promise.all([
      Appointment.countDocuments({ doctor: doctorId }),
      Appointment.countDocuments({ doctor: doctorId, status: 'pending' }),
      Appointment.countDocuments({ doctor: doctorId, status: 'confirmed' }),
      Appointment.countDocuments({ doctor: doctorId, status: 'completed' }),
      Appointment.countDocuments({ doctor: doctorId, status: 'cancelled' }),
    ]);

    // Last 7 days appointments
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentAppointments = await Appointment.countDocuments({
      doctor: doctorId,
      createdAt: { $gte: sevenDaysAgo },
    });

    const doctorProfile = await Doctor.findOne({ user: doctorId }).select(
      'averageRating totalReviews consultationFee totalAppointments specialization'
    );

    return successResponse(res, {
      overview: {
        totalAppointments,
        pendingAppointments,
        confirmedAppointments,
        completedAppointments,
        cancelledAppointments,
        recentAppointments,
      },
      profile: doctorProfile
        ? {
            averageRating: doctorProfile.averageRating || 0,
            totalReviews: doctorProfile.totalReviews || 0,
            consultationFee: doctorProfile.consultationFee || 0,
            specialization: doctorProfile.specialization,
          }
        : null,
    });
  } catch (error) {
    console.error('Doctor analytics error:', error);
    return errorResponse(res, 'Failed to fetch analytics', 500);
  }
};

// @desc    Get patient analytics
// @route   GET /api/analytics/patient
// @access  Private (Patient)
const getPatientAnalytics = async (req, res) => {
  try {
    const patientId = req.user._id;

    const [
      totalAppointments,
      pendingAppointments,
      completedAppointments,
      cancelledAppointments,
    ] = await Promise.all([
      Appointment.countDocuments({ patient: patientId }),
      Appointment.countDocuments({ patient: patientId, status: 'pending' }),
      Appointment.countDocuments({ patient: patientId, status: 'completed' }),
      Appointment.countDocuments({ patient: patientId, status: 'cancelled' }),
    ]);

    // Unique doctors visited
    const uniqueDoctors = await Appointment.distinct('doctor', {
      patient: patientId,
      status: 'completed',
    });

    return successResponse(res, {
      overview: {
        totalAppointments,
        pendingAppointments,
        completedAppointments,
        cancelledAppointments,
        uniqueDoctorsVisited: uniqueDoctors.length,
      },
    });
  } catch (error) {
    console.error('Patient analytics error:', error);
    return errorResponse(res, 'Failed to fetch analytics', 500);
  }
};

// @desc    Get admin analytics
// @route   GET /api/analytics/admin
// @access  Private (Admin)
const getAdminAnalytics = async (req, res) => {
  try {
    const [
      totalUsers,
      totalDoctors,
      totalPatients,
      pendingDoctors,
      totalAppointments,
      pendingAppointments,
      completedAppointments,
    ] = await Promise.all([
      User.countDocuments({ isActive: true }),
      User.countDocuments({ role: 'doctor', isActive: true }),
      User.countDocuments({ role: 'patient', isActive: true }),
      Doctor.countDocuments({ approvalStatus: 'pending' }),
      Appointment.countDocuments({}),
      Appointment.countDocuments({ status: 'pending' }),
      Appointment.countDocuments({ status: 'completed' }),
    ]);

    // Revenue (sum of fees for completed appointments)
    const revenueResult = await Appointment.aggregate([
      { $match: { status: 'completed', fee: { $exists: true } } },
      { $group: { _id: null, total: { $sum: '$fee' } } },
    ]);
    const totalRevenue = revenueResult[0]?.total || 0;

    return successResponse(res, {
      overview: {
        totalUsers,
        totalDoctors,
        totalPatients,
        pendingDoctors,
        totalAppointments,
        pendingAppointments,
        completedAppointments,
        totalRevenue,
      },
    });
  } catch (error) {
    console.error('Admin analytics error:', error);
    return errorResponse(res, 'Failed to fetch analytics', 500);
  }
};

module.exports = { getDoctorAnalytics, getPatientAnalytics, getAdminAnalytics };
