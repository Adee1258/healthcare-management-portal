require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const Review = require('../models/Review');
const MedicalRecord = require('../models/MedicalRecord');
const Notification = require('../models/Notification');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected for seeding');
};

const clearDB = async () => {
  await User.deleteMany({});
  await Doctor.deleteMany({});
  await Patient.deleteMany({});
  await Appointment.deleteMany({});
  await Review.deleteMany({});
  await MedicalRecord.deleteMany({});
  await Notification.deleteMany({});
  console.log('Database cleared');
};

const seed = async () => {
  await connectDB();
  await clearDB();

  // ============ CREATE USERS ============
  const PLAIN_PASSWORD = 'password123';

  // Admin
  const adminUser = await User.create({
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@healthcare.com',
    password: PLAIN_PASSWORD,
    role: 'admin',
    phone: '555-0001',
    isActive: true,
    isEmailVerified: true,
  });

  // Doctors
  const doctorUsersData = [
    { firstName: 'Sarah', lastName: 'Johnson', email: 'sarah.johnson@healthcare.com', phone: '555-0101', specialization: 'Cardiology', license: 'MD-CARD-001', exp: 12, fee: 150, bio: 'Dr. Sarah Johnson is a board-certified cardiologist with 12 years of experience in treating heart conditions. She specializes in preventive cardiology and heart failure management.', hospital: 'City Heart Center', city: 'New York', state: 'NY', rating: 4.8, reviews: 127 },
    { firstName: 'Michael', lastName: 'Chen', email: 'michael.chen@healthcare.com', phone: '555-0102', specialization: 'Neurology', license: 'MD-NEURO-002', exp: 15, fee: 175, bio: 'Dr. Michael Chen is a highly skilled neurologist specializing in stroke prevention and treatment, epilepsy, and movement disorders.', hospital: 'Brain & Spine Institute', city: 'Los Angeles', state: 'CA', rating: 4.9, reviews: 98 },
    { firstName: 'Emily', lastName: 'Rodriguez', email: 'emily.rodriguez@healthcare.com', phone: '555-0103', specialization: 'Pediatrics', license: 'MD-PEDS-003', exp: 8, fee: 100, bio: 'Dr. Emily Rodriguez is a compassionate pediatrician dedicated to providing comprehensive care for children from birth through adolescence.', hospital: 'Children\'s Medical Center', city: 'Chicago', state: 'IL', rating: 4.7, reviews: 210 },
    { firstName: 'David', lastName: 'Williams', email: 'david.williams@healthcare.com', phone: '555-0104', specialization: 'Orthopedics', license: 'MD-ORTH-004', exp: 20, fee: 200, bio: 'Dr. David Williams is an experienced orthopedic surgeon specializing in joint replacement, sports medicine, and trauma surgery.', hospital: 'Sports Medicine & Orthopedic Center', city: 'Houston', state: 'TX', rating: 4.6, reviews: 165 },
    { firstName: 'Lisa', lastName: 'Patel', email: 'lisa.patel@healthcare.com', phone: '555-0105', specialization: 'Dermatology', license: 'MD-DERM-005', exp: 10, fee: 120, bio: 'Dr. Lisa Patel is a board-certified dermatologist specializing in medical, surgical, and cosmetic dermatology.', hospital: 'Skin Health Clinic', city: 'Miami', state: 'FL', rating: 4.5, reviews: 88 },
    { firstName: 'James', lastName: 'Thompson', email: 'james.thompson@healthcare.com', phone: '555-0106', specialization: 'General Practice', license: 'MD-GP-006', exp: 18, fee: 80, bio: 'Dr. James Thompson provides comprehensive primary care for patients of all ages. He emphasizes preventive medicine and holistic health.', hospital: 'Community Health Center', city: 'Phoenix', state: 'AZ', rating: 4.4, reviews: 320 },
    { firstName: 'Anna', lastName: 'Martinez', email: 'anna.martinez@healthcare.com', phone: '555-0107', specialization: 'Psychiatry', license: 'MD-PSYCH-007', exp: 9, fee: 160, bio: 'Dr. Anna Martinez is a compassionate psychiatrist specializing in anxiety, depression, PTSD, and other mental health conditions.', hospital: 'Mental Wellness Institute', city: 'Seattle', state: 'WA', rating: 4.8, reviews: 72 },
    { firstName: 'Robert', lastName: 'Kim', email: 'robert.kim@healthcare.com', phone: '555-0108', specialization: 'Oncology', license: 'MD-ONCO-008', exp: 22, fee: 250, bio: 'Dr. Robert Kim is a renowned oncologist with expertise in solid tumors, immunotherapy, and personalized cancer treatment.', hospital: 'Cancer Treatment Center', city: 'Boston', state: 'MA', rating: 4.9, reviews: 145 },
  ];

  const doctorUsers = [];
  for (const d of doctorUsersData) {
    const u = await User.create({
      firstName: d.firstName,
      lastName: d.lastName,
      email: d.email,
      password: PLAIN_PASSWORD,
      role: 'doctor',
      phone: d.phone,
      isActive: true,
      isEmailVerified: true,
    });
    doctorUsers.push(u);
  }

  const doctorProfiles = await Promise.all(
    doctorUsersData.map((d, i) =>
      Doctor.create({
        user: doctorUsers[i]._id,
        specialization: d.specialization,
        licenseNumber: d.license,
        experience: d.exp,
        consultationFee: d.fee,
        bio: d.bio,
        hospital: d.hospital,
        approvalStatus: 'approved',
        isAcceptingPatients: true,
        averageRating: d.rating,
        totalReviews: d.reviews,
        totalAppointments: d.reviews + Math.floor(Math.random() * 100),
        address: { city: d.city, state: d.state, country: 'USA' },
        languages: ['English', i % 2 === 0 ? 'Spanish' : 'Mandarin'],
        availability: [
          { day: 'Monday', startTime: '09:00', endTime: '17:00', slotDuration: 30, isAvailable: true },
          { day: 'Tuesday', startTime: '09:00', endTime: '17:00', slotDuration: 30, isAvailable: true },
          { day: 'Wednesday', startTime: '10:00', endTime: '18:00', slotDuration: 30, isAvailable: true },
          { day: 'Thursday', startTime: '09:00', endTime: '17:00', slotDuration: 30, isAvailable: true },
          { day: 'Friday', startTime: '09:00', endTime: '15:00', slotDuration: 30, isAvailable: true },
        ],
        education: [
          { degree: 'MD', institution: 'Harvard Medical School', year: 2000 + i },
          { degree: 'Residency', institution: 'Johns Hopkins Hospital', year: 2004 + i },
        ],
      })
    )
  );

  // Patients
  const patientUsersData = [
    { firstName: 'John', lastName: 'Smith', email: 'john.smith@email.com', phone: '555-1001', dob: '1985-03-15', gender: 'male', blood: 'O+' },
    { firstName: 'Mary', lastName: 'Johnson', email: 'mary.johnson@email.com', phone: '555-1002', dob: '1990-07-22', gender: 'female', blood: 'A+' },
    { firstName: 'Bob', lastName: 'Davis', email: 'bob.davis@email.com', phone: '555-1003', dob: '1978-11-08', gender: 'male', blood: 'B+' },
    { firstName: 'Alice', lastName: 'Wilson', email: 'alice.wilson@email.com', phone: '555-1004', dob: '1995-05-30', gender: 'female', blood: 'AB+' },
    { firstName: 'Charlie', lastName: 'Brown', email: 'charlie.brown@email.com', phone: '555-1005', dob: '1968-09-12', gender: 'male', blood: 'A-' },
  ];

  const patientUsers = [];
  for (const p of patientUsersData) {
    const u = await User.create({
      firstName: p.firstName,
      lastName: p.lastName,
      email: p.email,
      password: PLAIN_PASSWORD,
      role: 'patient',
      phone: p.phone,
      isActive: true,
      isEmailVerified: true,
    });
    patientUsers.push(u);
  }

  const patientProfiles = await Promise.all(
    patientUsersData.map((p, i) =>
      Patient.create({
        user: patientUsers[i]._id,
        dateOfBirth: new Date(p.dob),
        gender: p.gender,
        bloodGroup: p.blood,
        height: 160 + i * 3,
        weight: 60 + i * 5,
        address: { city: 'New York', state: 'NY', country: 'USA' },
        chronicConditions: i === 0 ? ['Hypertension', 'Diabetes Type 2'] : i === 2 ? ['Asthma'] : [],
        allergies: i === 1 ? [{ allergen: 'Penicillin', reaction: 'Rash', severity: 'moderate' }] : [],
        emergencyContact: { name: `Emergency Contact ${i + 1}`, relationship: 'Spouse', phone: `555-900${i}` },
        totalAppointments: Math.floor(Math.random() * 10) + 1,
      })
    )
  );

  // ============ CREATE APPOINTMENTS ============
  const statuses = ['completed', 'completed', 'completed', 'confirmed', 'pending', 'cancelled'];
  const types = ['in-person', 'video', 'phone'];
  const reasons = [
    'Regular checkup', 'Follow-up visit', 'New symptoms', 'Prescription renewal',
    'Test results review', 'Chronic condition management',
  ];

  const appointments = [];
  const now = new Date();

  for (let i = 0; i < 30; i++) {
    const patientIdx = i % patientUsers.length;
    const doctorIdx = i % doctorUsers.length;
    const daysOffset = i < 20 ? -(i + 1) * 2 : (i - 19) * 3;
    const apptDate = new Date(now);
    apptDate.setDate(apptDate.getDate() + daysOffset);
    apptDate.setHours(0, 0, 0, 0);

    const hour = 9 + (i % 8);
    const timeSlot = `${String(hour).padStart(2, '0')}:${i % 2 === 0 ? '00' : '30'}`;
    const status = i < 20 ? 'completed' : statuses[i % statuses.length];

    try {
      const appt = await Appointment.create({
        patient: patientUsers[patientIdx]._id,
        doctor: doctorUsers[doctorIdx]._id,
        doctorProfile: doctorProfiles[doctorIdx]._id,
        patientProfile: patientProfiles[patientIdx]._id,
        date: apptDate,
        timeSlot,
        type: types[i % types.length],
        status,
        reason: reasons[i % reasons.length],
        fee: doctorProfiles[doctorIdx].consultationFee,
        isPaid: status === 'completed',
        diagnosis: status === 'completed' ? 'Patient examined, no acute concerns' : undefined,
        doctorNotes: status === 'completed' ? 'Patient is in good health. Continue current medications.' : undefined,
        completedAt: status === 'completed' ? apptDate : undefined,
        confirmedAt: ['confirmed', 'completed'].includes(status) ? apptDate : undefined,
      });
      appointments.push(appt);
    } catch (e) {
      // Skip duplicates
    }
  }

  // ============ CREATE REVIEWS ============
  const completedAppts = appointments.filter((a) => a.status === 'completed').slice(0, 15);
  const reviewComments = [
    'Excellent doctor! Very thorough and caring.',
    'Great experience, Dr. was very knowledgeable.',
    'Professional and attentive. Highly recommend.',
    'Very detailed explanation, felt well cared for.',
    'Quick appointment, friendly staff.',
    'Outstanding care, solved my problem immediately.',
    'Wonderful experience, felt comfortable throughout.',
    'Knowledgeable and patient, answered all my questions.',
  ];

  for (let i = 0; i < completedAppts.length; i++) {
    const appt = completedAppts[i];
    const rating = 3 + Math.floor(Math.random() * 3); // 3-5
    try {
      await Review.create({
        patient: appt.patient,
        doctor: appt.doctor,
        doctorProfile: appt.doctorProfile,
        appointment: appt._id,
        rating,
        comment: reviewComments[i % reviewComments.length],
        status: 'published',
        isVerified: true,
        categories: {
          punctuality: Math.min(5, rating + Math.floor(Math.random() * 2) - 1),
          communication: Math.min(5, rating),
          knowledgeable: Math.min(5, rating + 1),
          bedside_manner: Math.min(5, rating),
        },
      });
    } catch (e) {
      // Skip duplicates
    }
  }

  // ============ CREATE MEDICAL RECORDS ============
  const completedAppts2 = appointments.filter((a) => a.status === 'completed').slice(0, 10);

  for (let i = 0; i < completedAppts2.length; i++) {
    const appt = completedAppts2[i];
    await MedicalRecord.create({
      patient: appt.patient,
      patientProfile: appt.patientProfile,
      doctor: appt.doctor,
      doctorProfile: appt.doctorProfile,
      appointment: appt._id,
      recordType: ['consultation', 'lab_result', 'prescription'][i % 3],
      title: `Medical Record - ${new Date(appt.date).toLocaleDateString()}`,
      description: 'Patient presented with reported symptoms. Examination conducted.',
      diagnosis: ['Hypertension - Stage 1', 'Common Cold', 'Vitamin D Deficiency', 'Anxiety Disorder', 'Lower Back Pain'][i % 5],
      symptoms: ['Headache', 'Fatigue', 'Mild fever'][i % 3] ? [['Headache', 'Fatigue', 'Mild fever'][i % 3]] : [],
      treatment: 'Prescribed medication and lifestyle modifications recommended.',
      medications: [
        {
          name: ['Lisinopril', 'Ibuprofen', 'Vitamin D3', 'Sertraline', 'Naproxen'][i % 5],
          dosage: '10mg',
          frequency: 'Once daily',
          duration: '30 days',
          instructions: 'Take with food',
        },
      ],
      vitalSigns: {
        bloodPressure: '120/80',
        heartRate: 72 + i,
        temperature: 98.6,
        weight: 70 + i,
        oxygenSaturation: 98,
      },
    });
  }

  // ============ CREATE NOTIFICATIONS ============
  for (const user of [...patientUsers, ...doctorUsers]) {
    await Notification.create({
      recipient: user._id,
      type: 'system',
      title: 'Welcome to Healthcare Portal',
      message: 'Your account has been set up. Explore the portal to manage your health.',
      isRead: true,
    });
  }

  console.log('\n✅ Seed completed successfully!\n');
  console.log('═══════════════════════════════════════');
  console.log('📋 SEEDED ACCOUNTS:');
  console.log('═══════════════════════════════════════');
  console.log('👑 ADMIN:');
  console.log('   Email: admin@healthcare.com');
  console.log('   Password: password123\n');
  console.log('👨‍⚕️ DOCTORS (all use password: password123):');
  doctorUsersData.forEach((d) => {
    console.log(`   ${d.specialization}: ${d.email}`);
  });
  console.log('\n👤 PATIENTS (all use password: password123):');
  patientUsersData.forEach((p) => {
    console.log(`   ${p.firstName} ${p.lastName}: ${p.email}`);
  });
  console.log('═══════════════════════════════════════\n');

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
