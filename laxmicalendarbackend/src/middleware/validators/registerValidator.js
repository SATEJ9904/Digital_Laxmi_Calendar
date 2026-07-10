const { body } = require('express-validator');
const { PASSWORD_REGEX } = require('../../utils/passwordPolicy');
const handleValidation = require('./handleValidation');

const registerValidator = [
  body('fullName').trim().notEmpty().withMessage('Full name is required.').isLength({ max: 100 }),
  body('username')
    .trim()
    .notEmpty()
    .withMessage('Username is required.')
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be 3-30 characters.')
    .matches(/^[a-zA-Z0-9_.]+$/)
    .withMessage('Username may only contain letters, numbers, dots and underscores.'),
  body('email').trim().notEmpty().withMessage('Email is required.').isEmail().withMessage('Enter a valid email.').normalizeEmail(),
  body('mobile')
    .trim()
    .notEmpty()
    .withMessage('Mobile number is required.')
    .matches(/^[0-9+\- ]{7,15}$/)
    .withMessage('Enter a valid mobile number.'),
  body('password')
    .matches(PASSWORD_REGEX)
    .withMessage('Password must be 8+ characters and include uppercase, lowercase, a number and a special character.'),
  body('confirmPassword').custom((value, { req }) => value === req.body.password).withMessage('Passwords do not match.'),
  body('acceptTerms')
    .custom((value) => value === true || value === 'true')
    .withMessage('You must accept the terms to register.'),
  handleValidation,
];

module.exports = registerValidator;
