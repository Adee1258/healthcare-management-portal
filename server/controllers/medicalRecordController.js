const MedicalRecord = require('../models/MedicalRecord');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Notification = require('../models/Notification');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/apiResponse');

// @desc    Create medical record
// @route   POST /api/medical-records
// @access  Private (Doctor)
const createRecord = async (req, res) => {
  try {
    const {
      patientId, appointmentId, recordType, title, description,
      diagnosis, symptoms, treatment, medications, vitalSigns,
      labResults, followUpInstructions, nextVisitDate, tags,
    } = req.body;

    const doctorProfile = await Doctor.findOne({ user: req.user._id });
    if (!doctorProfile) {
      return errorResponse(res, 'Doctor profile not found', 404);
    }

    const patientProfile = await Patient.findOne({ user: patientId });

    const record = await MedicalRecord.create({
      patient: patientId,
      patientProfile: patientProfile?._id,
      doctor: req.user._id,
      doctorProfile: doctorProfile._id,
      appointment: appointmentId,
      recordType: recordType || 'consultation',
      title,
      description,
      diagnosis: diagnosis || [],
      symptoms: symptoms || [],
      treatment,
      medications: medications || [],
      vitalSigns,
      labResults: labResults || [],
      followUpInstructions,
      nextVisitDate,
      tags: tags || [],
    });

    // Notify patient
    await Notification.create({
      recipient: patientId,
      sender: req.user._id,
      type: 'medical_record_added',
      title: 'New Medical Record',
      message: `Dr. ${req.user.firstName} ${req.user.lastName} added a new medical record: ${title}`,
      data: { recordId: record._id },
      link: `/medical-records/${record._id}`,
    });

    const populatedRecord = await MedicalRecord.findById(record._id)
      .populate('patient', 'firstName lastName email')
      .populate('doctor', 'firstName lastName email')
      .populate('doctorProfile', 'specialization hospital')
      .populate('appointment', 'date timeSlot type');

    return successResponse(res, populatedRecord, 'Medical record created', 201);
  } catch (error) {
    console.error('Create record error:', error);
    return errorResponse(res, 'Failed to create medical record', 500);
  }
};

// @desc    Get medical records
// @route   GET /api/medical-records
// @access  Private
const getRecords = async (req, res) => {
  try {
    const { patientId, recordType, page = 1, limit = 10, startDate, endDate } = req.query;

    let query = {};

    if (req.user.role === 'patient') {
      query.patient = req.user._id;
    } else if (req.user.role === 'doctor') {
      query.doctor = req.user._id;
      if (patientId) query.patient = patientId;
    } else if (req.user.role === 'admin') {
      if (patientId) query.patient = patientId;
    }

    if (recordType) query.recordType = recordType;
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const [records, total] = await Promise.all([
      MedicalRecord.find(query)
        .populate('patient', 'firstName lastName email avatar')
        .populate('doctor', 'firstName lastName email avatar')
        .populate('doctorProfile', 'specialization hospital')
        .populate('appointment', 'date timeSlot type status')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      MedicalRecord.countDocuments(query),
    ]);

    return paginatedResponse(res, records, {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    });
  } catch (error) {
    return errorResponse(res, 'Failed to fetch records', 500);
  }
};

// @desc    Get single medical record
// @route   GET /api/medical-records/:id
// @access  Private
const getRecord = async (req, res) => {
  try {
    const record = await MedicalRecord.findById(req.params.id)
      .populate('patient', 'firstName lastName email phone avatar')
      .populate('doctor', 'firstName lastName email phone avatar')
      .populate('doctorProfile', 'specialization hospital address')
      .populate('patientProfile', 'dateOfBirth gender bloodGroup allergies')
      .populate('appointment', 'date timeSlot type status');

    if (!record) {
      return errorResponse(res, 'Medical record not found', 404);
    }

    // Access control
    if (
      req.user.role !== 'admin' &&
      record.patient._id.toString() !== req.user._id.toString() &&
      record.doctor._id.toString() !== req.user._id.toString()
    ) {
      return errorResponse(res, 'Not authorized', 403);
    }

    return successResponse(res, record);
  } catch (error) {
    return errorResponse(res, 'Failed to fetch record', 500);
  }
};

// @desc    Update medical record
// @route   PUT /api/medical-records/:id
// @access  Private (Doctor)
const updateRecord = async (req, res) => {
  try {
    const record = await MedicalRecord.findById(req.params.id);
    if (!record) {
      return errorResponse(res, 'Medical record not found', 404);
    }

    if (record.doctor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return errorResponse(res, 'Not authorized', 403);
    }

    const allowedFields = [
      'title', 'description', 'diagnosis', 'symptoms', 'treatment',
      'medications', 'vitalSigns', 'labResults', 'followUpInstructions',
      'nextVisitDate', 'tags', 'recordType',
    ];

    const updateData = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updateData[field] = req.body[field];
    });

    const updatedRecord = await MedicalRecord.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    )
      .populate('patient', 'firstName lastName email')
      .populate('doctor', 'firstName lastName email')
      .populate('doctorProfile', 'specialization hospital');

    return successResponse(res, updatedRecord, 'Medical record updated');
  } catch (error) {
    return errorResponse(res, 'Failed to update record', 500);
  }
};

// @desc    Delete medical record
// @route   DELETE /api/medical-records/:id
// @access  Private (Doctor/Admin)
const deleteRecord = async (req, res) => {
  try {
    const record = await MedicalRecord.findById(req.params.id);
    if (!record) {
      return errorResponse(res, 'Medical record not found', 404);
    }

    if (record.doctor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return errorResponse(res, 'Not authorized', 403);
    }

    await record.deleteOne();
    return successResponse(res, null, 'Medical record deleted');
  } catch (error) {
    return errorResponse(res, 'Failed to delete record', 500);
  }
};

// @desc    Get patient records for doctor
// @route   GET /api/medical-records/patient/:patientId
// @access  Private (Doctor/Admin)
const getPatientRecords = async (req, res) => {
  try {
    const records = await MedicalRecord.find({ patient: req.params.patientId })
      .populate('doctor', 'firstName lastName email')
      .populate('doctorProfile', 'specialization hospital')
      .sort({ createdAt: -1 });

    return successResponse(res, records);
  } catch (error) {
    return errorResponse(res, 'Failed to fetch patient records', 500);
  }
};

module.exports = {
  createRecord,
  getRecords,
  getRecord,
  updateRecord,
  deleteRecord,
  getPatientRecords,
};
