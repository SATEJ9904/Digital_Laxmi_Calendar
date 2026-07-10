const crypto = require('crypto');
const config = require('../config/env');

// OTP is short-lived and low-entropy by design and is already guarded by an attempt
// cap plus rate limiting, so a cheap sha256 hash is used instead of bcrypt - bcrypt's
// cost factor exists to slow down offline brute-force of long-lived secrets, which
// doesn't apply here and would only add latency.
function generateOtp() {
  return String(crypto.randomInt(100000, 1000000));
}

function hashOtp(otp) {
  return crypto.createHash('sha256').update(otp).digest('hex');
}

function generateResetToken() {
  return crypto.randomBytes(32).toString('hex');
}

function hashResetToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function otpExpiryDate() {
  return new Date(Date.now() + config.otpExpiryMinutes * 60 * 1000);
}

function resetTokenExpiryDate() {
  return new Date(Date.now() + config.resetTokenExpiryMinutes * 60 * 1000);
}

module.exports = {
  generateOtp,
  hashOtp,
  generateResetToken,
  hashResetToken,
  otpExpiryDate,
  resetTokenExpiryDate,
};
