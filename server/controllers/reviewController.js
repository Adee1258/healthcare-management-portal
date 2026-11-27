const Review = require('../models/Review');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Notification = require('../models/Notification');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/apiResponse');

// @desc    Create review
// @route   POST /api/reviews
// @access  Private (Patient)
const createReview = async (req, res) => {
  try {
    const { doctorId, appointmentId, rating, comment, categories, isAnonymous } = req.body;

    if (!doctorId || !rating) {
      return errorResponse(res, 'Doctor ID and rating are required', 400);
    }

    const doctorProfile = await Doctor.findById(doctorId).populate('user', 'firstName lastName email');
    if (!doctorProfile) {
      return errorResponse(res, 'Doctor not found', 404);
    }

    // Check if appointment exists and is completed
    if (appointmentId) {
      const appointment = await Appointment.findById(appointmentId);
      if (!appointment) {
        return errorResponse(res, 'Appointment not found', 404);
      }
      if (appointment.patient.toString() !== req.user._id.toString()) {
        return errorResponse(res, 'Not authorized to review this appointment', 403);
      }
      if (appointment.status !== 'completed') {
        return errorResponse(res, 'Can only review completed appointments', 400);
      }

      // Check duplicate review for appointment
      const existingReview = await Review.findOne({
        patient: req.user._id,
        appointment: appointmentId,
      });
      if (existingReview) {
        return errorResponse(res, 'You have already reviewed this appointment', 409);
      }
    }

    const review = await Review.create({
      patient: req.user._id,
      doctor: doctorProfile.user._id,
      doctorProfile: doctorProfile._id,
      appointment: appointmentId,
      rating,
      comment,
      categories,
      isAnonymous: isAnonymous || false,
    });

    // Notify doctor
    await Notification.create({
      recipient: doctorProfile.user._id,
      sender: req.user._id,
      type: 'new_review',
      title: 'New Review',
      message: `You received a ${rating}-star review from a patient.`,
      data: { reviewId: review._id },
      link: `/doctor/reviews`,
    });

    const populatedReview = await Review.findById(review._id)
      .populate('patient', 'firstName lastName avatar')
      .populate('doctorProfile', 'specialization');

    return successResponse(res, populatedReview, 'Review submitted', 201);
  } catch (error) {
    console.error('Create review error:', error);
    return errorResponse(res, 'Failed to submit review', 500);
  }
};

// @desc    Get reviews for a doctor
// @route   GET /api/reviews/doctor/:doctorId
// @access  Public
const getDoctorReviews = async (req, res) => {
  try {
    const { page = 1, limit = 10, sort = 'newest' } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const sortOptions = sort === 'highest' ? { rating: -1 } :
                       sort === 'lowest' ? { rating: 1 } :
                       { createdAt: -1 };

    const query = {
      doctorProfile: req.params.doctorId,
      status: 'published',
    };

    const [reviews, total] = await Promise.all([
      Review.find(query)
        .populate('patient', 'firstName lastName avatar')
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNum),
      Review.countDocuments(query),
    ]);

    // Mask anonymous reviews
    const processedReviews = reviews.map((r) => {
      const review = r.toJSON();
      if (review.isAnonymous) {
        review.patient = { firstName: 'Anonymous', lastName: 'Patient', avatar: '' };
      }
      return review;
    });

    // Rating distribution
    const ratingDist = await Review.aggregate([
      { $match: query },
      { $group: { _id: '$rating', count: { $sum: 1 } } },
      { $sort: { _id: -1 } },
    ]);

    return paginatedResponse(res, processedReviews, {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
      ratingDistribution: ratingDist,
    });
  } catch (error) {
    return errorResponse(res, 'Failed to fetch reviews', 500);
  }
};

// @desc    Get reviews by patient
// @route   GET /api/reviews/my
// @access  Private (Patient)
const getMyReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ patient: req.user._id })
      .populate('doctor', 'firstName lastName avatar')
      .populate('doctorProfile', 'specialization hospital')
      .populate('appointment', 'date timeSlot')
      .sort({ createdAt: -1 });

    return successResponse(res, reviews);
  } catch (error) {
    return errorResponse(res, 'Failed to fetch reviews', 500);
  }
};

// @desc    Update review
// @route   PUT /api/reviews/:id
// @access  Private (Patient)
const updateReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return errorResponse(res, 'Review not found', 404);
    }

    if (review.patient.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return errorResponse(res, 'Not authorized', 403);
    }

    const { rating, comment, categories, isAnonymous } = req.body;
    if (rating !== undefined) review.rating = rating;
    if (comment !== undefined) review.comment = comment;
    if (categories !== undefined) review.categories = categories;
    if (isAnonymous !== undefined) review.isAnonymous = isAnonymous;

    await review.save();

    return successResponse(res, review, 'Review updated');
  } catch (error) {
    return errorResponse(res, 'Failed to update review', 500);
  }
};

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @access  Private (Patient/Admin)
const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return errorResponse(res, 'Review not found', 404);
    }

    if (review.patient.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return errorResponse(res, 'Not authorized', 403);
    }

    const doctorProfileId = review.doctorProfile;
    await review.deleteOne();

    // Recalculate rating
    const Doctor = require('../models/Doctor');
    const stats = await Review.aggregate([
      { $match: { doctorProfile: doctorProfileId, status: 'published' } },
      { $group: { _id: '$doctorProfile', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);

    if (stats.length > 0) {
      await Doctor.findByIdAndUpdate(doctorProfileId, {
        averageRating: Math.round(stats[0].avgRating * 10) / 10,
        totalReviews: stats[0].count,
      });
    } else {
      await Doctor.findByIdAndUpdate(doctorProfileId, { averageRating: 0, totalReviews: 0 });
    }

    return successResponse(res, null, 'Review deleted');
  } catch (error) {
    return errorResponse(res, 'Failed to delete review', 500);
  }
};

// @desc    Get all reviews (Admin)
// @route   GET /api/reviews
// @access  Private (Admin)
const getAllReviews = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const [reviews, total] = await Promise.all([
      Review.find()
        .populate('patient', 'firstName lastName email')
        .populate('doctor', 'firstName lastName email')
        .populate('doctorProfile', 'specialization')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Review.countDocuments(),
    ]);

    return paginatedResponse(res, reviews, { total, page: pageNum, limit: limitNum, pages: Math.ceil(total / limitNum) });
  } catch (error) {
    return errorResponse(res, 'Failed to fetch reviews', 500);
  }
};

module.exports = { createReview, getDoctorReviews, getMyReviews, updateReview, deleteReview, getAllReviews };
