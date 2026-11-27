const mongoose = require('mongoose');

const vitalSignsSchema = new mongoose.Schema({
  bloodPressure: { type: String }, // "120/80"
  heartRate: { type: Number },    // bpm
  temperature: { type: Number },  // Fahrenheit
  weight: { type: Number },       // kg
  height: { type: Number },       // cm
  oxygenSaturation: { type: Number }, // %
  respiratoryRate: { type: Number },  // breaths/min
  bloodGlucose: { type: Number },    // mg/dL
  recordedAt: { type: Date, default: Date.now },
});

const labResultSchema = new mongoose.Schema({
  testName: { type: String, required: true },
  result: { type: String, required: true },
  normalRange: { type: String },
  unit: { type: String },
  isAbnormal: { type: Boolean, default: false },
  date: { type: Date, default: Date.now },
});

const attachmentSchema = new mongoose.Schema({
  fileName: { type: String, required: true },
  fileUrl: { type: String, required: true },
  fileType: { type: String },
  uploadedAt: { type: Date, default: Date.now },
});

const medicalRecordSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    patientProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    doctorProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
    },
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
    },
    recordType: {
      type: String,
      enum: ['consultation', 'lab_result', 'prescription', 'imaging', 'surgery', 'vaccination', 'other'],
      default: 'consultation',
    },
    title: {
      type: String,
      required: [true, 'Record title is required'],
      trim: true,
    },
    description: {
      type: String,
      maxlength: [3000, 'Description cannot exceed 3000 characters'],
    },
    diagnosis: [{ type: String }],
    symptoms: [{ type: String }],
    treatment: {
      type: String,
    },
    medications: [
      {
        name: String,
        dosage: String,
        frequency: String,
        duration: String,
        instructions: String,
      },
    ],
    vitalSigns: vitalSignsSchema,
    labResults: [labResultSchema],
    attachments: [attachmentSchema],
    followUpInstructions: { type: String },
    nextVisitDate: { type: Date },
    isConfidential: { type: Boolean, default: false },
    sharedWith: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    tags: [{ type: String }],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

medicalRecordSchema.index({ patient: 1, createdAt: -1 });
medicalRecordSchema.index({ doctor: 1, createdAt: -1 });
medicalRecordSchema.index({ appointment: 1 });
medicalRecordSchema.index({ recordType: 1 });

module.exports = mongoose.model('MedicalRecord', medicalRecordSchema);
