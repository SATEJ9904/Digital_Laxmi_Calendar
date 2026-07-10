const ApiError = require('../utils/ApiError');
const { COOKIE_NAMES, ERROR_CODES } = require('../utils/constants');

// Double-submit cookie check: the csrfToken cookie value must match the X-CSRF-Token
// header. A cross-site attacker can make the browser send cookies automatically but
// cannot read the cookie's value to set the matching header (blocked by same-origin).
function verifyCsrf(req, res, next) {
  const cookieToken = req.cookies?.[COOKIE_NAMES.CSRF_TOKEN];
  const headerToken = req.headers['x-csrf-token'];

  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return next(new ApiError(403, 'Invalid or missing CSRF token.', ERROR_CODES.CSRF_INVALID));
  }
  next();
}

module.exports = verifyCsrf;
