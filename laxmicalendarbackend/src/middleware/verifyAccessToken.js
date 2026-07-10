const jwt = require('jsonwebtoken');
const ApiError = require('../utils/ApiError');
const { ERROR_CODES, COOKIE_NAMES } = require('../utils/constants');
const tokenService = require('../services/tokenService');

// Attaches req.admin on success. Distinguishes an expired token from a missing/invalid
// one via error code, so the frontend interceptor only attempts a silent refresh on
// genuine expiry rather than on "never logged in".
function verifyAccessToken(req, res, next) {
  const token = req.cookies?.[COOKIE_NAMES.ACCESS_TOKEN];
  if (!token) {
    return next(new ApiError(401, 'Not authenticated.', ERROR_CODES.UNAUTHENTICATED));
  }

  try {
    const payload = tokenService.verifyAccessToken(token);
    req.admin = { id: payload.sub, username: payload.username };
    return next();
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      return next(new ApiError(401, 'Access token expired.', ERROR_CODES.TOKEN_EXPIRED));
    }
    return next(new ApiError(401, 'Invalid access token.', ERROR_CODES.UNAUTHENTICATED));
  }
}

module.exports = verifyAccessToken;
