// Mirrored on the backend in src/utils/passwordPolicy.js - keep both in sync.
// Requires: 8+ chars, at least one lowercase, one uppercase, one digit, one special char.
export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

const STRENGTH_LABELS = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong'];

// Small local heuristic (length + character-class checks) instead of a bundled
// zxcvbn-style library, which is unnecessarily large for a coarse strength meter.
export function getPasswordStrength(password = '') {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  const normalized = Math.min(score, 4);
  return { score: normalized, label: STRENGTH_LABELS[normalized] };
}
