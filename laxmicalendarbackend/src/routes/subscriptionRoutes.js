const express = require('express');
const controller = require('../controllers/subscriptionController');
const asyncHandler = require('../middleware/asyncHandler');
const { subscriptionLimiter } = require('../middleware/rateLimiters');
const {
  createSubscriptionValidator,
  verifyPaymentValidator,
  mobileParamValidator,
} = require('../middleware/validators/subscriptionValidators');

const router = express.Router();

// Consumer-facing (the RN app) - no admin auth; see customerRoutes.js for why.
router.use(subscriptionLimiter);

router.get('/pricing', asyncHandler(controller.getPricing));
router.post('/', createSubscriptionValidator, asyncHandler(controller.createSubscription));
router.post('/verify', verifyPaymentValidator, asyncHandler(controller.verifyPayment));
router.get('/mine/:mobile', mobileParamValidator, asyncHandler(controller.getMySubscription));

module.exports = router;
