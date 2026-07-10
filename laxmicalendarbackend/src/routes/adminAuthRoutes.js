const express = require('express');
const controller = require('../controllers/adminAuthController');
const asyncHandler = require('../middleware/asyncHandler');
const verifyAccessToken = require('../middleware/verifyAccessToken');
const verifyCsrf = require('../middleware/verifyCsrf');
const { loginLimiter, forgotPasswordLimiter } = require('../middleware/rateLimiters');
const registerValidator = require('../middleware/validators/registerValidator');
const loginValidator = require('../middleware/validators/loginValidator');
const forgotPasswordValidator = require('../middleware/validators/forgotPasswordValidator');
const verifyOtpValidator = require('../middleware/validators/verifyOtpValidator');
const resetPasswordValidator = require('../middleware/validators/resetPasswordValidator');

const router = express.Router();

router.get('/setup-status', asyncHandler(controller.getSetupStatus));

router.post('/register', verifyCsrf, registerValidator, asyncHandler(controller.register));

router.post('/login', loginLimiter, verifyCsrf, loginValidator, asyncHandler(controller.login));

router.post('/logout', verifyCsrf, asyncHandler(controller.logout));

router.post(
  '/forgot-password',
  forgotPasswordLimiter,
  verifyCsrf,
  forgotPasswordValidator,
  asyncHandler(controller.forgotPassword)
);

router.post(
  '/verify-otp',
  forgotPasswordLimiter,
  verifyCsrf,
  verifyOtpValidator,
  asyncHandler(controller.verifyOtp)
);

router.post(
  '/reset-password',
  forgotPasswordLimiter,
  verifyCsrf,
  resetPasswordValidator,
  asyncHandler(controller.resetPassword)
);

router.get('/profile', verifyAccessToken, asyncHandler(controller.getProfile));

router.post('/refresh-token', verifyCsrf, asyncHandler(controller.refreshToken));

module.exports = router;
