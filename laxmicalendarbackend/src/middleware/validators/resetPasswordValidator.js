const { body } = require('express-validator');
const { PASSWORD_REGEX } = require('../../utils/passwordPolicy');
const handleValidation = require('./handleValidation');

const resetPasswordValidator = [
  body('usernameOrEmail').trim().notEmpty().withMessage('Username or email is required.'),
  body('resetToken').trim().notEmpty().withMessage('Reset token is required.'),
  body('newPassword')
    .matches(PASSWORD_REGEX)
    .withMessage('Password must be 8+ characters and include uppercase, lowercase, a number and a special character.'),
  body('confirmPassword').custom((value, { req }) => value === req.body.newPassword).withMessage('Passwords do not match.'),
  handleValidation,
];

module.exports = resetPasswordValidator;
