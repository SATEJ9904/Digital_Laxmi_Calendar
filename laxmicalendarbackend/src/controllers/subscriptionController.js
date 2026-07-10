const subscriptionService = require('../services/subscriptionService');
const customerService = require('../services/customerService');
const pricingService = require('../services/pricingService');
const ApiError = require('../utils/ApiError');
const { sendSuccess } = require('../utils/ApiResponse');

const getPricing = async (_req, res) => {
  sendSuccess(res, 200, { pricing: pricingService.computeSubscriptionPricing() });
};

const createSubscription = async (req, res) => {
  const result = await subscriptionService.createSubscriptionForCustomer(req.body.customerId);
  sendSuccess(res, 201, result, 'Subscription created.');
};

const verifyPayment = async (req, res) => {
  const { razorpayPaymentId, razorpaySubscriptionId, razorpaySignature } = req.body;
  const result = await subscriptionService.verifyAndRecordPayment({
    razorpayPaymentId,
    razorpaySubscriptionId,
    razorpaySignature,
  });
  sendSuccess(res, 200, result, 'Payment verified.');
};

const getMySubscription = async (req, res) => {
  const customer = await customerService.getByMobile(req.params.mobile);
  if (!customer) {
    throw new ApiError(404, 'No profile found for this mobile number.', 'NOT_FOUND');
  }
  const subscription = await subscriptionService.getActiveSubscriptionForCustomer(customer._id);
  sendSuccess(res, 200, { subscription });
};

module.exports = { getPricing, createSubscription, verifyPayment, getMySubscription };
