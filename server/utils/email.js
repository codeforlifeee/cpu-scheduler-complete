const nodemailer = require('nodemailer');
const crypto = require('crypto');
require('dotenv').config();


const transporter = nodemailer.createTransport({
  host: 'smtp-relay.brevo.com', // Corrected the host to the SMTP server hostname
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
}); 

console.log('SMTP_USER:', process.env.SMTP_USER); // Log SMTP_USER for debugging
console.log('SMTP_PASS:', process.env.SMTP_PASS); // Log SMTP_PASS for debugging

const generateOTP = () => {
  return crypto.randomInt(100000, 999999).toString();
};

const sendOTPEmail = async (email, otp, type) => {
  const subject = type === 'verify' ? 'Verify Your Email - CPU Scheduler' : 'Reset Your Password - CPU Scheduler';
  const message = type === 'verify' 
    ? `Your verification code is: ${otp}. This code will expire in 10 minutes.`
    : `Your password reset code is: ${otp}. This code will expire in 10 minutes.`;

  const mailOptions = {
    from: process.env.SENDER_EMAIL,
    to: email,
    subject,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">CPU Scheduling Algorithm Visualizer</h2>
        <p style="font-size: 16px; color: #555;">${message}</p>
        <div style="background-color: #f4f4f4; padding: 20px; text-align: center; margin: 20px 0;">
          <h1 style="color: #007bff; margin: 0; font-size: 32px; letter-spacing: 5px;">${otp}</h1>
        </div>
        <p style="font-size: 14px; color: #888;">
          If you didn't request this, please ignore this email.
        </p>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('OTP email sent successfully');
  } catch (error) {
    console.error('Error sending OTP email:', error.response || error.message || error); // Improved error logging
    throw error;
  }
};

module.exports = {
  generateOTP,
  sendOTPEmail
};
