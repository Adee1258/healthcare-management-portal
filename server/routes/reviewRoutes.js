const express = require('express');
const router = express.Router();
const {
  createReview,
  getDoctorReviews,
  getMyReviews,
  updateReview,
  deleteReview,
  getAllReviews,
} = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');

router.get('/doctor/:doctorId', getDoctorReviews);
router.use(protect);

router.post('/', authorize('patient'), createReview);
router.get('/', authorize('admin'), getAllReviews);
router.get('/my', authorize('patient'), getMyReviews);
router.put('/:id', updateReview);
router.delete('/:id', deleteReview);

module.exports = router;
