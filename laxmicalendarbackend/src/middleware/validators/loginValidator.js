const { body } = require('express-validator');
const handleValidation = require('./handleValidation');

const loginValidator = [
  body('usernameOrEmail').trim().notEmpty().withMessage('Username or email is required.'),
  body('password').notEmpty().withMessage('Password is required.'),
  handleValidation,
];

module.exports = loginValidator;
