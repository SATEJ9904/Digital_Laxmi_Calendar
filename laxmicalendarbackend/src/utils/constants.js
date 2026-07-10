const config = require('../config/env');

const COOKIE_NAMES = {
  ACCESS_TOKEN: 'accessToken',
  REFRESH_TOKEN: 'refreshToken',
  CSRF_TOKEN: 'csrfToken',
};

const ERROR_CODES = {
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  UNAUTHENTICATED: 'UNAUTHENTICATED',
  ACCOUNT_LOCKED: 'ACCOUNT_LOCKED',
  CSRF_INVALID: 'CSRF_INVALID',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
};

// Shared by expiry-parsing helpers: converts "15m" / "7d" style strings to milliseconds.
function expiryToMs(expiry) {
  const match = /^(\d+)([smhd])$/.exec(expiry);
  if (!match) throw new Error(`Invalid expiry format: ${expiry}`);
  const value = Number(match[1]);
  const unitMs = { s: 1000, m: 60 * 1000, h: 60 * 60 * 1000, d: 24 * 60 * 60 * 1000 };
  return value * unitMs[match[2]];
}

module.exports = {
  COOKIE_NAMES,
  ERROR_CODES,
  expiryToMs,
  SALT_ROUNDS: config.bcryptSaltRounds,
};
