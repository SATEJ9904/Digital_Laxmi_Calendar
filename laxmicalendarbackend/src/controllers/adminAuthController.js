const adminAuthService = require('../services/adminAuthService');
const { sendSuccess } = require('../utils/ApiResponse');

function requestMeta(req) {
  return { userAgent: req.headers['user-agent'] || '', ipAddress: req.ip };
}

const getSetupStatus = async (req, res) => {
  const registrationOpen = await adminAuthService.isRegistrationOpen();
  sendSuccess(res, 200, { initialized: !registrationOpen });
};

const register = async (req, res) => {
  const { fullName, username, email, mobile, password } = req.body;
  const admin = await adminAuthService.registerFirstAdmin(
    { fullName, username, email, mobile, password },
    res,
    requestMeta(req)
  );
  sendSuccess(res, 201, { admin }, 'Administrator account created.');
};

const login = async (req, res) => {
  const { usernameOrEmail, password } = req.body;
  const admin = await adminAuthService.login({ usernameOrEmail, password }, res, requestMeta(req));
  sendSuccess(res, 200, { admin }, 'Login successful.');
};

const logout = async (req, res) => {
  await adminAuthService.logout(req, res);
  sendSuccess(res, 200, null, 'Logged out.');
};

const forgotPassword = async (req, res) => {
  const result = await adminAuthService.requestOtp({ usernameOrEmail: req.body.usernameOrEmail });
  sendSuccess(res, 200, null, result.message);
};

const verifyOtp = async (req, res) => {
  const { usernameOrEmail, otp } = req.body;
  const { resetToken } = await adminAuthService.verifyOtp({ usernameOrEmail, otp });
  sendSuccess(res, 200, { resetToken }, 'OTP verified.');
};

const resetPassword = async (req, res) => {
  const { usernameOrEmail, resetToken, newPassword } = req.body;
  await adminAuthService.resetPassword({ usernameOrEmail, resetToken, newPassword });
  sendSuccess(res, 200, null, 'Password updated. Please login with your new password.');
};

const getProfile = async (req, res) => {
  const admin = await adminAuthService.getProfile(req.admin.id);
  sendSuccess(res, 200, { admin });
};

const refreshToken = async (req, res) => {
  await adminAuthService.rotateRefreshToken(req, res);
  sendSuccess(res, 200, null, 'Session refreshed.');
};

module.exports = {
  getSetupStatus,
  register,
  login,
  logout,
  forgotPassword,
  verifyOtp,
  resetPassword,
  getProfile,
  refreshToken,
};
