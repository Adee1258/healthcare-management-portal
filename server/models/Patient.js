const mongoose = require('mongoose');

const allergySchema = new mongoose.Schema({
  allergen: { type: String, required: true },
  reaction: { type: String },
  severity: { type: String, enum: ['mild', 'moderate', 'severe'], default: 'mild' },
});

const medicationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  dosage: { type: String },
  frequency: { type: String },
  startDate: { type: Date },
  endDate: { type: Date },
  prescribedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' },
  isActive: { type: Boolean, default: true },
});

const patientSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    dateOfBirth: { type: Date },
    gender: {
      type: String,
      enum: ['male', 'female', 'other', 'prefer_not_to_say'],
    },
    bloodGroup: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', ''],
      default: '',
    },
    height: { type: Number }, // in cm
    weight: { type: Number }, // in kg
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: { type: String, default: 'USA' },
    },
    emergencyContact: {
      name: String,
      relationship: String,
      phone: String,
    },
    insuranceInfo: {
      provider: String,
      policyNumber: String,
      groupNumber: String,
      expiryDate: Date,
    },
    allergies: [allergySchema],
    currentMedications: [medicationSchema],
    chronicConditions: [{ type: String }],
    preferredDoctors: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' }],
    totalAppointments: { type: Number, default: 0 },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual for age
patientSchema.virtual('age').get(function () {
  if (!this.dateOfBirth) return null;
  const today = new Date();
  const birth = new Date(this.dateOfBirth);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
});

// Virtual for BMI
patientSchema.virtual('bmi').get(function () {
  if (!this.height || !this.weight) return null;
  const heightM = this.height / 100;
  return (this.weight / (heightM * heightM)).toFixed(1);
});

module.exports = mongoose.model('Patient', patientSchema);
