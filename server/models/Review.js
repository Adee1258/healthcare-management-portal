const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    doctorProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
    },
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5'],
    },
    comment: {
      type: String,
      trim: true,
      maxlength: [1000, 'Review cannot exceed 1000 characters'],
    },
    categories: {
      punctuality: { type: Number, min: 1, max: 5 },
      communication: { type: Number, min: 1, max: 5 },
      knowledgeable: { type: Number, min: 1, max: 5 },
      bedside_manner: { type: Number, min: 1, max: 5 },
    },
    isAnonymous: { type: Boolean, default: false },
    isVerified: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ['published', 'pending', 'rejected'],
      default: 'published',
    },
    adminNote: { type: String },
    helpfulVotes: { type: Number, default: 0 },
    reportCount: { type: Number, default: 0 },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// One review per appointment per patient
reviewSchema.index({ patient: 1, appointment: 1 }, { unique: true, sparse: true });
reviewSchema.index({ doctor: 1, createdAt: -1 });
reviewSchema.index({ rating: -1 });

// Update doctor average rating after review save
reviewSchema.post('save', async function () {
  await updateDoctorRating(this.doctorProfile);
});

// Fires for doc.remove() — legacy
reviewSchema.post('remove', async function () {
  await updateDoctorRating(this.doctorProfile);
});

// Fires for findByIdAndDelete / findOneAndDelete
reviewSchema.post('findOneAndDelete', async function (doc) {
  if (doc) await updateDoctorRating(doc.doctorProfile);
});

async function updateDoctorRating(doctorProfileId) {
  const Doctor = require('./Doctor');
  const Review = mongoose.model('Review');

  const stats = await Review.aggregate([
    { $match: { doctorProfile: doctorProfileId, status: 'published' } },
    {
      $group: {
        _id: '$doctorProfile',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await Doctor.findByIdAndUpdate(doctorProfileId, {
      averageRating: Math.round(stats[0].avgRating * 10) / 10,
      totalReviews: stats[0].count,
    });
  } else {
    await Doctor.findByIdAndUpdate(doctorProfileId, {
      averageRating: 0,
      totalReviews: 0,
    });
  }
}

module.exports = mongoose.model('Review', reviewSchema);
