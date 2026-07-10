const ApiError = require('../utils/ApiError');

function notFoundHandler(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`, 'NOT_FOUND'));
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      error: { message: err.message, code: err.code, details: err.details },
    });
  }

  console.error(err);
  return res.status(500).json({
    success: false,
    error: { message: 'Internal server error.', code: 'INTERNAL_ERROR' },
  });
}

module.exports = { notFoundHandler, errorHandler };
