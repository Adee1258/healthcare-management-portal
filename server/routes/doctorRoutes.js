const express = require('express');
const router = express.Router();
const {
  getDoctors,
  getDoctor,
  getDoctorByUser,
  updateDoctorProfile,
  getAllDoctorsAdmin,
  updateDoctorApproval,
  getDoctorSlots,
  getSpecializations,
} = require('../controllers/doctorController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getDoctors);
router.get('/specializations', getSpecializations);
router.get('/admin/all', protect, authorize('admin'), getAllDoctorsAdmin);
router.get('/user/:userId', protect, getDoctorByUser);
router.get('/:id', getDoctor);
router.get('/:id/slots', getDoctorSlots);
router.put('/:id', protect, authorize('doctor', 'admin'), updateDoctorProfile);
router.put('/:id/approval', protect, authorize('admin'), updateDoctorApproval);

module.exports = router;
