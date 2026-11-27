const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getUser,
  toggleUserStatus,
  deleteUser,
  updatePatientProfile,
  getPatientProfile,
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', authorize('admin'), getAllUsers);
router.get('/patient/profile', authorize('patient'), getPatientProfile);
router.put('/patient/profile', authorize('patient'), updatePatientProfile);
router.get('/:id', authorize('admin'), getUser);
router.put('/:id/toggle-status', authorize('admin'), toggleUserStatus);
router.delete('/:id', authorize('admin'), deleteUser);

module.exports = router;
