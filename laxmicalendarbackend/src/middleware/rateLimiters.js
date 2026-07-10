const rateLimit = require('express-rate-limit');

const jsonHandler = (req, res) => {
  res.status(429).json({
    success: false,
    error: { message: 'Too many requests. Please try again later.', code: 'RATE_LIMITED' },
  });
};

// Throttles brute-force login attempts per IP. Account-level lockout (see Admin.lockUntil)
// handles the case where an attacker rotates IPs against a single known username.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: jsonHandler,
});

// Shared by /forgot-password and /verify-otp: both are ways to probe/guess OTPs.
const forgotPasswordLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: jsonHandler,
});

// Consumer-facing subscription endpoints have no login/OTP gate at all (see
// customerService), so this is the only thing standing between them and abuse
// (e.g. spamming profile/subscription creation from a single device).
const subscriptionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: jsonHandler,
});

module.exports = { loginLimiter, forgotPasswordLimiter, subscriptionLimiter };
