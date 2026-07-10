const { body } = require('express-validator');
const handleValidation = require('./handleValidation');

const createCalendarYearValidator = [
  body('year').isInt({ min: 2000, max: 2100 }).withMessage('Year must be between 2000 and 2100.').toInt(),
  handleValidation,
];

module.exports = { createCalendarYearValidator };
