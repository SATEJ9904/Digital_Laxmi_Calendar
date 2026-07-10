const multer = require('multer');
const config = require('../config/env');
const ApiError = require('../utils/ApiError');

// Memory storage (not disk): the buffer is passed straight to mupdf/sharp without a
// temp-file dance, which is fine at this file-size ceiling for a single-admin tool.
// The mimetype check here is a cheap first gate only - it's client-controlled and
// spoofable, so pdfExtractionService re-validates via magic bytes before trusting it.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.maxPdfSizeMb * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== 'application/pdf') {
      return cb(new ApiError(422, 'Only PDF files are accepted.', 'INVALID_FILE_TYPE'));
    }
    cb(null, true);
  },
}).single('pdf');

// Adapts multer's own errors (file-too-large, fileFilter rejection) into ApiError
// so they reach the client as clean 4xx JSON instead of falling through to a 500.
module.exports = function uploadPdf(req, res, next) {
  upload(req, res, (err) => {
    if (!err) return next();
    if (err instanceof ApiError) return next(err);
    if (err.code === 'LIMIT_FILE_SIZE') {
      return next(new ApiError(413, `PDF exceeds the ${config.maxPdfSizeMb}MB size limit.`, 'FILE_TOO_LARGE'));
    }
    return next(new ApiError(400, err.message || 'Upload failed.', 'UPLOAD_ERROR'));
  });
};
