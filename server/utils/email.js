const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const transporter = createTransporter();
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      text,
      html,
    });
    console.log(`Email sent: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error(`Email send error: ${error.message}`);
    return { success: false, error: error.message };
  }
};

const emailTemplates = {
  appointmentConfirmation: (appointment, patient, doctor) => ({
    subject: 'Appointment Confirmation - Healthcare Portal',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f8faff;">
        <div style="background: #1d4ed8; padding: 20px; border-radius: 8px 8px 0 0; text-align: center;">
          <h1 style="color: white; margin: 0;">Healthcare Portal</h1>
        </div>
        <div style="background: white; padding: 30px; border-radius: 0 0 8px 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <h2 style="color: #1d4ed8;">Appointment Confirmed</h2>
          <p>Dear ${patient.firstName} ${patient.lastName},</p>
          <p>Your appointment has been successfully booked.</p>
          <div style="background: #eff6ff; padding: 15px; border-radius: 8px; border-left: 4px solid #1d4ed8;">
            <p><strong>Doctor:</strong> Dr. ${doctor.firstName} ${doctor.lastName}</p>
            <p><strong>Specialization:</strong> ${doctor.specialization}</p>
            <p><strong>Date:</strong> ${new Date(appointment.date).toLocaleDateString()}</p>
            <p><strong>Time:</strong> ${appointment.timeSlot}</p>
            <p><strong>Type:</strong> ${appointment.type}</p>
            <p><strong>Status:</strong> ${appointment.status}</p>
          </div>
          <p style="margin-top: 20px;">Please arrive 10 minutes before your scheduled time.</p>
          <p>Thank you for using Healthcare Portal.</p>
        </div>
      </div>
    `,
  }),

  appointmentCancellation: (appointment, patient, doctor) => ({
    subject: 'Appointment Cancelled - Healthcare Portal',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f8faff;">
        <div style="background: #dc2626; padding: 20px; border-radius: 8px 8px 0 0; text-align: center;">
          <h1 style="color: white; margin: 0;">Healthcare Portal</h1>
        </div>
        <div style="background: white; padding: 30px; border-radius: 0 0 8px 8px;">
          <h2 style="color: #dc2626;">Appointment Cancelled</h2>
          <p>Dear ${patient.firstName} ${patient.lastName},</p>
          <p>Your appointment with Dr. ${doctor.firstName} ${doctor.lastName} on ${new Date(appointment.date).toLocaleDateString()} at ${appointment.timeSlot} has been cancelled.</p>
          <p>If you have questions, please contact us.</p>
        </div>
      </div>
    `,
  }),

  welcomeEmail: (user) => ({
    subject: 'Welcome to Healthcare Portal',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f8faff;">
        <div style="background: #1d4ed8; padding: 20px; border-radius: 8px 8px 0 0; text-align: center;">
          <h1 style="color: white; margin: 0;">Healthcare Portal</h1>
        </div>
        <div style="background: white; padding: 30px; border-radius: 0 0 8px 8px;">
          <h2 style="color: #1d4ed8;">Welcome, ${user.firstName}!</h2>
          <p>Thank you for registering with Healthcare Portal.</p>
          <p>You can now access all our features including:</p>
          <ul>
            <li>Search and book appointments with qualified doctors</li>
            <li>View your medical records</li>
            <li>Track your health history</li>
          </ul>
          <p>Start by exploring our network of healthcare professionals.</p>
        </div>
      </div>
    `,
  }),

  doctorApproval: (doctor) => ({
    subject: 'Your Doctor Profile Has Been Approved - Healthcare Portal',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f8faff;">
        <div style="background: #1d4ed8; padding: 20px; border-radius: 8px 8px 0 0; text-align: center;">
          <h1 style="color: white; margin: 0;">Healthcare Portal</h1>
        </div>
        <div style="background: white; padding: 30px; border-radius: 0 0 8px 8px;">
          <h2 style="color: #16a34a;">Profile Approved!</h2>
          <p>Dear Dr. ${doctor.firstName} ${doctor.lastName},</p>
          <p>Congratulations! Your doctor profile has been approved by our admin team.</p>
          <p>You can now receive appointment bookings from patients.</p>
          <p>Login to your dashboard to manage your schedule and patient appointments.</p>
        </div>
      </div>
    `,
  }),

  newAppointmentDoctor: (appointment, patient, doctor) => ({
    subject: 'New Appointment Booked - Healthcare Portal',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f8faff;">
        <div style="background: #1d4ed8; padding: 20px; border-radius: 8px 8px 0 0; text-align: center;">
          <h1 style="color: white; margin: 0;">Healthcare Portal</h1>
        </div>
        <div style="background: white; padding: 30px; border-radius: 0 0 8px 8px;">
          <h2 style="color: #1d4ed8;">New Appointment</h2>
          <p>Dear Dr. ${doctor.firstName} ${doctor.lastName},</p>
          <p>A new appointment has been booked with you.</p>
          <div style="background: #eff6ff; padding: 15px; border-radius: 8px; border-left: 4px solid #1d4ed8;">
            <p><strong>Patient:</strong> ${patient.firstName} ${patient.lastName}</p>
            <p><strong>Date:</strong> ${new Date(appointment.date).toLocaleDateString()}</p>
            <p><strong>Time:</strong> ${appointment.timeSlot}</p>
            <p><strong>Type:</strong> ${appointment.type}</p>
            <p><strong>Reason:</strong> ${appointment.reason || 'Not specified'}</p>
          </div>
        </div>
      </div>
    `,
  }),
};

module.exports = { sendEmail, emailTemplates };
