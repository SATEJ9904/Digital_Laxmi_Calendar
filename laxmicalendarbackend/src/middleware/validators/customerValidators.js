const { body, param } = require('express-validator');
const handleValidation = require('./handleValidation');

const upsertProfileValidator = [
  body('fullName').trim().notEmpty().withMessage('Full name is required.'),
  body('mobile').matches(/^[6-9]\d{9}$/).withMessage('Enter a valid 10-digit Indian mobile number.'),
  body('email').trim().isEmail().withMessage('Enter a valid email address.').normalizeEmail(),
  body('state').trim().notEmpty().withMessage('State is required.'),
  handleValidation,
];

const mobileParamValidator = [
  param('mobile').matches(/^[6-9]\d{9}$/).withMessage('Invalid mobile number.'),
  handleValidation,
];

module.exports = { upsertProfileValidator, mobileParamValidator };
