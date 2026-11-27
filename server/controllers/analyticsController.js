const Appointment = require('../models/Appointment');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Review = require('../models/Review');
const MedicalRecord = require('../models/MedicalRecord');
const { successResponse, errorResponse } = require('../utils/apiResponse');

// @desc    Get admin dashboard analytics
// @route   GET /api/analytics/admin
// @access  Private (Admin)
const getAdminAnalytics = async (req, res) => {
  try {
    const { period = '30' } = req.query;
    const daysBack = parseInt(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysBack);

    const [
      totalUsers,
      totalDoctors,
      totalPatients,
      pendingDoctors,
      totalAppointments,
      completedAppointments,
      cancelledAppointments,
      recentAppointments,
      appointmentsByStatus,
      appointmentsByType,
      appointmentsByDay,
      topDoctors,
      revenueData,
      newUsersOverTime,
      appointmentsOverTime,
    ] = await Promise.all([
      User.countDocuments({ isActive: true }),
      Doctor.countDocuments({ approvalStatus: 'approved' }),
      Patient.countDocuments(),
      Doctor.countDocuments({ approvalStatus: 'pending' }),
      Appointment.countDocuments(),
      Appointment.countDocuments({ status: 'completed' }),
      Appointment.countDocuments({ status: 'cancelled' }),
      Appointment.find({ createdAt: { $gte: startDate } })
        .populate('patient', 'firstName lastName')
        .populate('doctor', 'firstName lastName')
        .populate('doctorProfile', 'specialization')
        .sort({ createdAt: -1 })
        .limit(5),
      Appointment.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Appointment.aggregate([
        { $group: { _id: '$type', count: { $sum: 1 } } },
      ]),
      Appointment.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate },
            status: { $in: ['completed', 'confirmed', 'pending'] },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m-%d', date: '$date' },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        { $limit: 30 },
      ]),
      Doctor.find({ approvalStatus: 'approved' })
        .sort({ totalAppointments: -1, averageRating: -1 })
        .limit(5)
        .populate('user', 'firstName lastName avatar'),
      Appointment.aggregate([
        { $match: { status: 'completed', isPaid: true } },
        { $group: { _id: null, total: { $sum: '$fee' }, count: { $sum: 1 } } },
      ]),
      User.aggregate([
        {
          $match: { createdAt: { $gte: startDate } },
        },
        {
          $group: {
            _id: {
              date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
              role: '$role',
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.date': 1 } },
      ]),
      Appointment.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    // Specialization breakdown
    const specializationStats = await Doctor.aggregate([
      { $match: { approvalStatus: 'approved' } },
      { $group: { _id: '$specialization', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    // Average rating
    const avgRatingResult = await Review.aggregate([
      { $match: { status: 'published' } },
      { $group: { _id: null, avgRating: { $avg: '$rating' }, total: { $sum: 1 } } },
    ]);

    const analytics = {
      overview: {
        totalUsers,
        totalDoctors,
        totalPatients,
        pendingDoctors,
        totalAppointments,
        completedAppointments,
        cancelledAppointments,
        completionRate: totalAppointments > 0
          ? ((completedAppointments / totalAppointments) * 100).toFixed(1)
          : 0,
        totalRevenue: revenueData[0]?.total || 0,
        avgRating: avgRatingResult[0]?.avgRating?.toFixed(1) || 0,
        totalReviews: avgRatingResult[0]?.total || 0,
      },
      charts: {
        appointmentsByStatus: appointmentsByStatus.map((s) => ({
          name: s._id,
          value: s.count,
        })),
        appointmentsByType: appointmentsByType.map((t) => ({
          name: t._id,
          value: t.count,
        })),
        appointmentsByDay,
        specializationStats: specializationStats.map((s) => ({
          name: s._id,
          value: s.count,
        })),
        newUsersOverTime,
        appointmentsOverTime,
      },
      topDoctors,
      recentAppointments,
    };

    return successResponse(res, analytics);
  } catch (error) {
    console.error('Admin analytics error:', error);
    return errorResponse(res, 'Failed to fetch analytics', 500);
  }
};

// @desc    Get doctor dashboard analytics
// @route   GET /api/analytics/doctor
// @access  Private (Doctor)
const getDoctorAnalytics = async (req, res) => {
  try {
    const doctorId = req.user._id;
    const { period = '30' } = req.query;
    const daysBack = parseInt(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysBack);

    const [
      totalAppointments,
      completedAppointments,
      cancelledAppointments,
      pendingAppointments,
      todayAppointments,
      appointmentsByStatus,
      appointmentsByType,
      appointmentsOverTime,
      recentPatients,
      reviewStats,
      monthlyRevenue,
    ] = await Promise.all([
      Appointment.countDocuments({ doctor: doctorId }),
      Appointment.countDocuments({ doctor: doctorId, status: 'completed' }),
      Appointment.countDocuments({ doctor: doctorId, status: 'cancelled' }),
      Appointment.countDocuments({ doctor: doctorId, status: { $in: ['pending', 'confirmed'] } }),
      Appointment.countDocuments({
        doctor: doctorId,
        date: {
          $gte: new Date(new Date().setHours(0, 0, 0, 0)),
          $lte: new Date(new Date().setHours(23, 59, 59, 999)),
        },
        status: { $nin: ['cancelled'] },
      }),
      Appointment.aggregate([
        { $match: { doctor: doctorId } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Appointment.aggregate([
        { $match: { doctor: doctorId } },
        { $group: { _id: '$type', count: { $sum: 1 } } },
      ]),
      Appointment.aggregate([
        { $match: { doctor: doctorId, createdAt: { $gte: startDate } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Appointment.find({ doctor: doctorId, status: 'completed' })
        .populate('patient', 'firstName lastName avatar')
        .sort({ completedAt: -1 })
        .limit(5),
      Review.aggregate([
        { $match: { doctor: doctorId } },
        {
          $group: {
            _id: null,
            avgRating: { $avg: '$rating' },
            total: { $sum: 1 },
            dist: { $push: '$rating' },
          },
        },
      ]),
      Appointment.aggregate([
        { $match: { doctor: doctorId, status: 'completed', createdAt: { $gte: startDate } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$completedAt' } },
            revenue: { $sum: '$fee' },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const doctorProfile = await Doctor.findOne({ user: doctorId });
    const ratingDistribution = [1, 2, 3, 4, 5].map((r) => ({
      rating: r,
      count: reviewStats[0]?.dist?.filter((d) => d === r).length || 0,
    }));

    return successResponse(res, {
      overview: {
        totalAppointments,
        completedAppointments,
        cancelledAppointments,
        pendingAppointments,
        todayAppointments,
        averageRating: doctorProfile?.averageRating || 0,
        totalReviews: doctorProfile?.totalReviews || 0,
        completionRate: totalAppointments > 0
          ? ((completedAppointments / totalAppointments) * 100).toFixed(1)
          : 0,
      },
      charts: {
        appointmentsByStatus: appointmentsByStatus.map((s) => ({ name: s._id, value: s.count })),
        appointmentsByType: appointmentsByType.map((t) => ({ name: t._id, value: t.count })),
        appointmentsOverTime,
        ratingDistribution,
        monthlyRevenue,
      },
      recentPatients,
    });
  } catch (error) {
    console.error('Doctor analytics error:', error);
    return errorResponse(res, 'Failed to fetch analytics', 500);
  }
};

// @desc    Get patient dashboard analytics
// @route   GET /api/analytics/patient
// @access  Private (Patient)
const getPatientAnalytics = async (req, res) => {
  try {
    const patientId = req.user._id;

    const [
      totalAppointments,
      completedAppointments,
      upcomingAppointments,
      totalRecords,
      appointmentsByType,
      appointmentsOverTime,
      doctorsVisited,
    ] = await Promise.all([
      Appointment.countDocuments({ patient: patientId }),
      Appointment.countDocuments({ patient: patientId, status: 'completed' }),
      Appointment.countDocuments({
        patient: patientId,
        date: { $gte: new Date() },
        status: { $in: ['pending', 'confirmed'] },
      }),
      MedicalRecord.countDocuments({ patient: patientId }),
      Appointment.aggregate([
        { $match: { patient: patientId } },
        { $group: { _id: '$type', count: { $sum: 1 } } },
      ]),
      Appointment.aggregate([
        { $match: { patient: patientId } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$date' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        { $limit: 12 },
      ]),
      Appointment.distinct('doctor', { patient: patientId, status: 'completed' }),
    ]);

    return successResponse(res, {
      overview: {
        totalAppointments,
        completedAppointments,
        upcomingAppointments,
        totalRecords,
        doctorsVisited: doctorsVisited.length,
      },
      charts: {
        appointmentsByType: appointmentsByType.map((t) => ({ name: t._id, value: t.count })),
        appointmentsOverTime,
      },
    });
  } catch (error) {
    return errorResponse(res, 'Failed to fetch patient analytics', 500);
  }
};

module.exports = { getAdminAnalytics, getDoctorAnalytics, getPatientAnalytics };
