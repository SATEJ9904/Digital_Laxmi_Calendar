const express = require('express');
const controller = require('../controllers/customerController');
const asyncHandler = require('../middleware/asyncHandler');
const { subscriptionLimiter } = require('../middleware/rateLimiters');
const { upsertProfileValidator, mobileParamValidator } = require('../middleware/validators/customerValidators');

const router = express.Router();

// Consumer-facing (the RN app) - no admin auth, since there is no consumer
// login system. Rate-limited instead; see rateLimiters.js.
router.use(subscriptionLimiter);

router.post('/profile', upsertProfileValidator, asyncHandler(controller.upsertProfile));
router.get('/profile/:mobile', mobileParamValidator, asyncHandler(controller.getProfileByMobile));

module.exports = router;
