// Mirrored on the frontend in src/utils/passwordPolicy.js - keep both in sync.
// Requires: 8+ chars, at least one lowercase, one uppercase, one digit, one special char.
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

function isStrongPassword(password) {
  return typeof password === 'string' && PASSWORD_REGEX.test(password);
}

module.exports = { PASSWORD_REGEX, isStrongPassword };
