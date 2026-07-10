const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');
const RefreshToken = require('../models/RefreshToken');
const ApiError = require('../utils/ApiError');
const { ERROR_CODES, SALT_ROUNDS } = require('../utils/constants');
const config = require('../config/env');
const tokenService = require('./tokenService');
const otpService = require('./otpService');
const emailService = require('./emailService');

const GENERIC_FORGOT_PASSWORD_MESSAGE =
  'If an account with that username or email exists, a one-time password has been sent to the registered email address.';

async function isRegistrationOpen() {
  const count = await Admin.countDocuments();
  return count === 0;
}

function toSafeAdmin(admin) {
  return {
    id: admin._id,
    fullName: admin.fullName,
    username: admin.username,
    email: admin.email,
    mobile: admin.mobile,
    isFirstAdmin: admin.isFirstAdmin,
    lastLogin: admin.lastLogin,
    createdAt: admin.createdAt,
  };
}

async function registerFirstAdmin({ fullName, username, email, mobile, password }, res, requestMeta) {
  if (!(await isRegistrationOpen())) {
    throw new ApiError(403, 'Registration is closed. An administrator account already exists.', 'REGISTRATION_CLOSED');
  }

  const existing = await Admin.findOne({ $or: [{ username: username.toLowerCase() }, { email: email.toLowerCase() }] });
  if (existing) {
    throw new ApiError(409, 'Username or email is already in use.', 'DUPLICATE_ACCOUNT');
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const admin = await Admin.create({
    fullName,
    username: username.toLowerCase(),
    email: email.toLowerCase(),
    mobile,
    passwordHash,
    isFirstAdmin: true,
    lastLogin: new Date(),
  });

  await tokenService.issueSession(res, admin, requestMeta);
  return toSafeAdmin(admin);
}

async function login({ usernameOrEmail, password }, res, requestMeta) {
  const identifier = usernameOrEmail.toLowerCase();
  const admin = await Admin.findOne({ $or: [{ username: identifier }, { email: identifier }] }).select(
    '+passwordHash'
  );

  // Same generic error whether the account doesn't exist or the password is wrong -
  // avoids revealing which usernames/emails are registered.
  const invalidCredentialsError = () => new ApiError(401, 'Invalid username or password.', 'INVALID_CREDENTIALS');

  if (!admin || !admin.isActive) {
    throw invalidCredentialsError();
  }

  if (admin.lockUntil && admin.lockUntil > new Date()) {
    throw new ApiError(423, 'Account temporarily locked due to too many failed attempts. Try again later.', ERROR_CODES.ACCOUNT_LOCKED);
  }

  const passwordMatches = await bcrypt.compare(password, admin.passwordHash);
  if (!passwordMatches) {
    admin.failedLoginAttempts += 1;
    if (admin.failedLoginAttempts >= config.maxLoginAttempts) {
      admin.lockUntil = new Date(Date.now() + config.lockTimeMinutes * 60 * 1000);
      admin.failedLoginAttempts = 0;
    }
    await admin.save();
    throw invalidCredentialsError();
  }

  admin.failedLoginAttempts = 0;
  admin.lockUntil = null;
  admin.lastLogin = new Date();
  await admin.save();

  await tokenService.issueSession(res, admin, requestMeta);
  return toSafeAdmin(admin);
}

async function logout(req, res) {
  const rawRefreshToken = req.cookies?.refreshToken;
  if (rawRefreshToken) {
    const tokenHash = tokenService.hashToken(rawRefreshToken);
    await RefreshToken.updateOne({ tokenHash, revokedAt: null }, { revokedAt: new Date() });
  }
  tokenService.clearAuthCookies(res);
}

async function getProfile(adminId) {
  const admin = await Admin.findById(adminId);
  if (!admin || !admin.isActive) {
    throw new ApiError(401, 'Admin not found.', ERROR_CODES.UNAUTHENTICATED);
  }
  return toSafeAdmin(admin);
}

async function requestOtp({ usernameOrEmail }) {
  const identifier = usernameOrEmail.toLowerCase();
  const admin = await Admin.findOne({ $or: [{ username: identifier }, { email: identifier }] });

  if (admin && admin.isActive) {
    const otp = otpService.generateOtp();
    admin.otpHash = otpService.hashOtp(otp);
    admin.otpExpiresAt = otpService.otpExpiryDate();
    admin.otpAttempts = 0;
    await admin.save();
    await emailService.sendOtpEmail(admin.email, otp);
  }

  // Always the same response, regardless of whether the account exists.
  return { message: GENERIC_FORGOT_PASSWORD_MESSAGE };
}

async function verifyOtp({ usernameOrEmail, otp }) {
  const identifier = usernameOrEmail.toLowerCase();
  const admin = await Admin.findOne({ $or: [{ username: identifier }, { email: identifier }] }).select(
    '+otpHash'
  );

  const invalidOtpError = () => new ApiError(400, 'Invalid or expired OTP.', 'INVALID_OTP');

  if (!admin || !admin.otpHash || !admin.otpExpiresAt || admin.otpExpiresAt < new Date()) {
    throw invalidOtpError();
  }

  if (admin.otpAttempts >= config.otpMaxAttempts) {
    throw new ApiError(429, 'Too many incorrect attempts. Please request a new OTP.', 'OTP_ATTEMPTS_EXCEEDED');
  }

  if (otpService.hashOtp(otp) !== admin.otpHash) {
    admin.otpAttempts += 1;
    await admin.save();
    throw invalidOtpError();
  }

  const resetToken = otpService.generateResetToken();
  admin.resetTokenHash = otpService.hashResetToken(resetToken);
  admin.resetTokenExpiresAt = otpService.resetTokenExpiryDate();
  admin.otpHash = null;
  admin.otpExpiresAt = null;
  admin.otpAttempts = 0;
  await admin.save();

  return { resetToken };
}

async function resetPassword({ usernameOrEmail, resetToken, newPassword }) {
  const identifier = usernameOrEmail.toLowerCase();
  const admin = await Admin.findOne({ $or: [{ username: identifier }, { email: identifier }] }).select(
    '+resetTokenHash'
  );

  const invalidTokenError = () => new ApiError(400, 'Invalid or expired reset token.', 'INVALID_RESET_TOKEN');

  if (!admin || !admin.resetTokenHash || !admin.resetTokenExpiresAt || admin.resetTokenExpiresAt < new Date()) {
    throw invalidTokenError();
  }

  if (otpService.hashResetToken(resetToken) !== admin.resetTokenHash) {
    throw invalidTokenError();
  }

  admin.passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  admin.passwordChangedAt = new Date();
  admin.resetTokenHash = null;
  admin.resetTokenExpiresAt = null;
  admin.failedLoginAttempts = 0;
  admin.lockUntil = null;
  await admin.save();

  // Force re-login on every device after a password reset.
  await RefreshToken.updateMany({ adminId: admin._id, revokedAt: null }, { revokedAt: new Date() });
}

async function rotateRefreshToken(req, res) {
  const rawRefreshToken = req.cookies?.refreshToken;
  if (!rawRefreshToken) {
    throw new ApiError(401, 'Refresh token missing.', ERROR_CODES.UNAUTHENTICATED);
  }

  let payload;
  try {
    payload = tokenService.verifyRefreshToken(rawRefreshToken);
  } catch {
    tokenService.clearAuthCookies(res);
    throw new ApiError(401, 'Refresh token invalid or expired.', ERROR_CODES.UNAUTHENTICATED);
  }

  const tokenHash = tokenService.hashToken(rawRefreshToken);
  const existing = await RefreshToken.findOne({ tokenHash, revokedAt: null, expiresAt: { $gt: new Date() } });

  if (!existing) {
    // Either genuinely expired, or this token was already rotated once before -
    // replaying an old token is a signal of possible theft, so nuke the session.
    tokenService.clearAuthCookies(res);
    throw new ApiError(401, 'Session expired. Please login again.', ERROR_CODES.UNAUTHENTICATED);
  }

  const admin = await Admin.findById(payload.sub);
  if (!admin || !admin.isActive) {
    tokenService.clearAuthCookies(res);
    throw new ApiError(401, 'Session expired. Please login again.', ERROR_CODES.UNAUTHENTICATED);
  }

  existing.revokedAt = new Date();
  await existing.save();

  await tokenService.issueSession(res, admin, {
    userAgent: req.headers['user-agent'] || '',
    ipAddress: req.ip,
  });
}

module.exports = {
  isRegistrationOpen,
  registerFirstAdmin,
  login,
  logout,
  getProfile,
  requestOtp,
  verifyOtp,
  resetPassword,
  rotateRefreshToken,
};
