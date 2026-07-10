const { body } = require('express-validator');
const handleValidation = require('./handleValidation');

const verifyOtpValidator = [
  body('usernameOrEmail').trim().notEmpty().withMessage('Username or email is required.'),
  body('otp')
    .trim()
    .notEmpty()
    .withMessage('OTP is required.')
    .isLength({ min: 6, max: 6 })
    .withMessage('OTP must be 6 digits.')
    .isNumeric()
    .withMessage('OTP must be numeric.'),
  handleValidation,
];

module.exports = verifyOtpValidator;
