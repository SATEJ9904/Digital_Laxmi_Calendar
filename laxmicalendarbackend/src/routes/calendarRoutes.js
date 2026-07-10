const express = require('express');
const controller = require('../controllers/calendarController');
const asyncHandler = require('../middleware/asyncHandler');
const verifyAccessToken = require('../middleware/verifyAccessToken');
const verifyCsrf = require('../middleware/verifyCsrf');
const uploadPdf = require('../middleware/uploadPdf');
const { createCalendarYearValidator } = require('../middleware/validators/calendarValidators');
const touchPointValidator = require('../middleware/validators/touchPointValidator');

const router = express.Router();

// Every calendar route requires an authenticated admin.
router.use(verifyAccessToken);

router.post('/years', createCalendarYearValidator, verifyCsrf, asyncHandler(controller.createCalendarYear));
router.get('/years', asyncHandler(controller.listCalendarYears));
router.get('/years/:yearId', asyncHandler(controller.getCalendarYear));
router.post('/years/:yearId/upload', verifyCsrf, uploadPdf, asyncHandler(controller.uploadPdf));
router.get('/years/:yearId/months', asyncHandler(controller.listMonthPages));

router.get('/months/:monthPageId', asyncHandler(controller.getMonthPage));
router.get('/months/:monthPageId/touch-points', asyncHandler(controller.getTouchPoints));
router.put(
  '/months/:monthPageId/touch-points/:date',
  touchPointValidator,
  verifyCsrf,
  asyncHandler(controller.saveTouchPoint)
);
router.delete('/months/:monthPageId/touch-points/:date', verifyCsrf, asyncHandler(controller.deleteTouchPoint));

router.get('/files/*splat', asyncHandler(controller.serveFile));

module.exports = router;
