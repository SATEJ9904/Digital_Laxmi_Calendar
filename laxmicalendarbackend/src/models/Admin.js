const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    mobile: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true, select: false },

    isActive: { type: Boolean, default: true },
    isFirstAdmin: { type: Boolean, default: false },
    lastLogin: { type: Date, default: null },

    // Account-lockout / brute-force protection
    failedLoginAttempts: { type: Number, default: 0 },
    lockUntil: { type: Date, default: null },

    // Forgot-password OTP - only ever store a hash, never the plaintext code
    otpHash: { type: String, default: null, select: false },
    otpExpiresAt: { type: Date, default: null },
    otpAttempts: { type: Number, default: 0 },

    // One-time authorization to call /reset-password after a verified OTP
    resetTokenHash: { type: String, default: null, select: false },
    resetTokenExpiresAt: { type: Date, default: null },

    // Lets verifyAccessToken reject tokens issued before a password change/reset
    passwordChangedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Admin', adminSchema);
