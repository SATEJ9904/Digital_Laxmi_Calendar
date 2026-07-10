const crypto = require('crypto');
const config = require('../config/env');
const { COOKIE_NAMES } = require('../utils/constants');

// Runs globally, before routes, so a CSRF token cookie exists even for unauthenticated
// requests (login/register themselves must be CSRF-protectable). Must be readable by
// client-side JS, so it is NOT httpOnly - the double-submit pattern relies on the
// browser sending it back as a cookie while the frontend echoes it as a request header.
function ensureCsrfCookie(req, res, next) {
  if (!req.cookies?.[COOKIE_NAMES.CSRF_TOKEN]) {
    const csrfToken = crypto.randomBytes(24).toString('hex');
    res.cookie(COOKIE_NAMES.CSRF_TOKEN, csrfToken, {
      httpOnly: false,
      secure: config.isProduction,
      sameSite: 'lax',
      path: '/',
    });
    req.cookies[COOKIE_NAMES.CSRF_TOKEN] = csrfToken;
  }
  next();
}

module.exports = ensureCsrfCookie;
