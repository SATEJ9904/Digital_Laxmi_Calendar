const { body } = require('express-validator');
const handleValidation = require('./handleValidation');

const forgotPasswordValidator = [
  body('usernameOrEmail').trim().notEmpty().withMessage('Username or email is required.'),
  handleValidation,
];

module.exports = forgotPasswordValidator;
