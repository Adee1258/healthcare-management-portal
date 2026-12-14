const express = require('express');
const router = express.Router();
const { getDoctorAnalytics, getPatientAnalytics, getAdminAnalytics } = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/auth');

router.get('/doctor',  protect, authorize('doctor', 'admin'), getDoctorAnalytics);
router.get('/patient', protect, authorize('patient', 'admin'), getPatientAnalytics);
router.get('/admin',   protect, authorize('admin'), getAdminAnalytics);

module.exports = router;
