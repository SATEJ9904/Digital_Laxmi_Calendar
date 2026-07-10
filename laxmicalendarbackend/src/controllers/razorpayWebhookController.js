const razorpayService = require('../services/razorpayService');
const subscriptionService = require('../services/subscriptionService');
const ApiError = require('../utils/ApiError');

// req.body is a raw Buffer here (see the express.raw() mount in app.js), which
// is required: the signature is computed over the exact bytes Razorpay sent,
// not a re-serialized JSON.parse/stringify round trip of them.
const handleWebhook = async (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  const isValid = razorpayService.verifyWebhookSignature(req.body, signature);
  if (!isValid) {
    throw new ApiError(400, 'Invalid webhook signature.', 'INVALID_SIGNATURE');
  }

  const event = JSON.parse(req.body.toString('utf8'));
  await subscriptionService.applyWebhookEvent(event);

  // Razorpay only cares about the 2xx; retries on anything else.
  res.status(200).json({ success: true });
};

module.exports = { handleWebhook };
