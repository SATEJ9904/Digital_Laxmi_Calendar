const nodemailer = require('nodemailer');
const config = require('../config/env');

let transporter = null;
if (config.smtp.host) {
  transporter = nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.port === 465,
    auth: config.smtp.user ? { user: config.smtp.user, pass: config.smtp.pass } : undefined,
  });
}

async function sendOtpEmail(toEmail, otp) {
  const subject = 'Your Digital Laxmi Calendar admin OTP';
  const text = `Your one-time password is ${otp}. It expires in ${config.otpExpiryMinutes} minutes. If you did not request this, you can ignore this email.`;

  if (!transporter) {
    // Dev fallback: no SMTP configured, so the OTP is surfaced on the server console
    // instead of being silently dropped. Lets the full flow be tested without real creds.
    console.log(`[emailService] SMTP not configured. OTP for ${toEmail}: ${otp}`);
    return;
  }

  await transporter.sendMail({ from: config.smtp.from, to: toEmail, subject, text });
}

module.exports = { sendOtpEmail };
