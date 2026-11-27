const express = require('express');
const router = express.Router();
const {
  createRecord,
  getRecords,
  getRecord,
  updateRecord,
  deleteRecord,
  getPatientRecords,
} = require('../controllers/medicalRecordController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.post('/', authorize('doctor', 'admin'), createRecord);
router.get('/', getRecords);
router.get('/patient/:patientId', authorize('doctor', 'admin'), getPatientRecords);
router.get('/:id', getRecord);
router.put('/:id', authorize('doctor', 'admin'), updateRecord);
router.delete('/:id', authorize('doctor', 'admin'), deleteRecord);

module.exports = router;
