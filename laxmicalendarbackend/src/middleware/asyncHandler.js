// Wraps an async route handler so a rejected promise reaches next(err) and the
// central errorHandler, instead of becoming an unhandled rejection.
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;
