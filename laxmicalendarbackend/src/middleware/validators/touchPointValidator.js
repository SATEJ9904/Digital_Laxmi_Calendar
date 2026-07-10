const { body } = require('express-validator');
const handleValidation = require('./handleValidation');

const touchPointValidator = [
  body('x').isFloat({ min: 0, max: 1 }).withMessage('x must be between 0 and 1.'),
  body('y').isFloat({ min: 0, max: 1 }).withMessage('y must be between 0 and 1.'),
  body('width').isFloat({ min: 0, max: 1 }).withMessage('width must be between 0 and 1.'),
  body('height').isFloat({ min: 0, max: 1 }).withMessage('height must be between 0 and 1.'),
  body('locked').optional().isBoolean().withMessage('locked must be a boolean.'),
  handleValidation,
];

module.exports = touchPointValidator;
