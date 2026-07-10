const { body, param } = require('express-validator');
const handleValidation = require('./handleValidation');

const createSubscriptionValidator = [
  body('customerId').isMongoId().withMessage('A valid customerId is required.'),
  handleValidation,
];

const verifyPaymentValidator = [
  body('razorpayPaymentId').trim().notEmpty().withMessage('razorpayPaymentId is required.'),
  body('razorpaySubscriptionId').trim().notEmpty().withMessage('razorpaySubscriptionId is required.'),
  body('razorpaySignature').trim().notEmpty().withMessage('razorpaySignature is required.'),
  handleValidation,
];

const mobileParamValidator = [
  param('mobile').matches(/^[6-9]\d{9}$/).withMessage('Invalid mobile number.'),
  handleValidation,
];

module.exports = { createSubscriptionValidator, verifyPaymentValidator, mobileParamValidator };
