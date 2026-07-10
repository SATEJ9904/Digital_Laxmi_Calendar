const { validationResult } = require('express-validator');
const ApiError = require('../../utils/ApiError');
const { ERROR_CODES } = require('../../utils/constants');

// Runs at the end of every validator chain; turns express-validator's error list into
// a single ApiError with a details array the frontend can map back to form fields.
function handleValidation(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const details = result.array().map((e) => ({ field: e.path, message: e.msg }));
    return next(new ApiError(400, 'Validation failed.', ERROR_CODES.VALIDATION_ERROR, details));
  }
  next();
}

module.exports = handleValidation;
