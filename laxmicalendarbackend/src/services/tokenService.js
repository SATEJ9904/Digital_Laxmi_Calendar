const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const config = require('../config/env');
const { COOKIE_NAMES, expiryToMs } = require('../utils/constants');
const RefreshToken = require('../models/RefreshToken');

function signAccessToken(admin) {
  return jwt.sign({ sub: admin._id.toString(), username: admin.username }, config.accessTokenSecret, {
    expiresIn: config.accessTokenExpiry,
  });
}

function signRefreshToken(admin) {
  return jwt.sign({ sub: admin._id.toString(), jti: crypto.randomUUID() }, config.refreshTokenSecret, {
    expiresIn: config.refreshTokenExpiry,
  });
}

function verifyAccessToken(token) {
  return jwt.verify(token, config.accessTokenSecret);
}

function verifyRefreshToken(token) {
  return jwt.verify(token, config.refreshTokenSecret);
}

function hashToken(rawToken) {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

const cookieBaseOptions = {
  httpOnly: true,
  secure: config.isProduction,
  // Cross-origin production deployments must switch to sameSite:'none' + secure:true (requires HTTPS).
  sameSite: 'lax',
  path: '/',
};

function setAuthCookies(res, { accessToken, refreshToken }) {
  res.cookie(COOKIE_NAMES.ACCESS_TOKEN, accessToken, {
    ...cookieBaseOptions,
    maxAge: expiryToMs(config.accessTokenExpiry),
  });
  res.cookie(COOKIE_NAMES.REFRESH_TOKEN, refreshToken, {
    ...cookieBaseOptions,
    maxAge: expiryToMs(config.refreshTokenExpiry),
  });
}

function clearAuthCookies(res) {
  res.clearCookie(COOKIE_NAMES.ACCESS_TOKEN, cookieBaseOptions);
  res.clearCookie(COOKIE_NAMES.REFRESH_TOKEN, cookieBaseOptions);
  res.clearCookie(COOKIE_NAMES.CSRF_TOKEN, { ...cookieBaseOptions, httpOnly: false });
}

// Issues a fresh access+refresh token pair, persists the refresh token's hash, and sets cookies.
async function issueSession(res, admin, { userAgent = '', ipAddress = '' } = {}) {
  const accessToken = signAccessToken(admin);
  const refreshToken = signRefreshToken(admin);

  await RefreshToken.create({
    adminId: admin._id,
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(Date.now() + expiryToMs(config.refreshTokenExpiry)),
    userAgent,
    ipAddress,
  });

  setAuthCookies(res, { accessToken, refreshToken });
}

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  hashToken,
  setAuthCookies,
  clearAuthCookies,
  issueSession,
};
