const Subscription = require('../models/Subscription');
const Transaction = require('../models/Transaction');
const customerService = require('./customerService');
const razorpayService = require('./razorpayService');
const pricingService = require('./pricingService');
const config = require('../config/env');
const ApiError = require('../utils/ApiError');

const METHODS = ['card', 'upi', 'netbanking', 'wallet', 'emi'];

function toMethod(razorpayMethod) {
  return METHODS.includes(razorpayMethod) ? razorpayMethod : 'other';
}

// Starts a new recurring subscription for a customer: ensures they have a
// Razorpay Customer, creates the Razorpay Subscription against the single
// yearly Plan, and stores a local record the app/admin can read without
// hitting Razorpay's API. Returns everything the RN app needs to open Checkout.
async function createSubscriptionForCustomer(customerId) {
  if (!config.razorpay.planId) {
    throw new ApiError(
      500,
      'No subscription plan is configured yet. Run `node src/scripts/createRazorpayPlan.js` first.',
      'PLAN_NOT_CONFIGURED'
    );
  }

  const customer = await customerService.getByIdOrThrow(customerId);

  if (!customer.razorpayCustomerId) {
    const rzpCustomer = await razorpayService.createCustomer({
      name: customer.fullName,
      email: customer.email,
      contact: customer.mobile,
    });
    customer.razorpayCustomerId = rzpCustomer.id;
    await customer.save();
  }

  const rzpSubscription = await razorpayService.createSubscription({
    planId: config.razorpay.planId,
    razorpayCustomerId: customer.razorpayCustomerId,
    notes: { customerId: customer._id.toString() },
  });

  const subscription = await Subscription.create({
    customerId: customer._id,
    razorpaySubscriptionId: rzpSubscription.id,
    razorpayPlanId: config.razorpay.planId,
    status: rzpSubscription.status,
    shortUrl: rzpSubscription.short_url || null,
  });

  return {
    subscription,
    razorpayKeyId: config.razorpay.keyId,
    pricing: pricingService.computeSubscriptionPricing(),
  };
}

// Records a captured (or failed) payment against a subscription, keyed by
// Razorpay's payment id so this is safe to call twice - once from the app's
// post-checkout /verify call (fast UI feedback) and again from the
// subscription.charged webhook (the authoritative source, since renewals
// happen with the app closed).
async function recordTransactionFromPayment({ customerId, subscriptionId, razorpayPaymentId, status, method }) {
  const pricing = pricingService.computeSubscriptionPricing();

  return Transaction.findOneAndUpdate(
    { razorpayPaymentId },
    {
      $set: {
        customerId,
        subscriptionId,
        status,
        method: toMethod(method),
        capturedAt: status === 'captured' ? new Date() : null,
        basePrice: pricing.basePrice,
        gstRate: pricing.gstRate,
        gstAmount: pricing.gstAmount,
        razorpayFeeAmount: pricing.razorpayFeeAmount,
        totalAmount: pricing.totalAmount,
        currency: pricing.currency,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}

// Called by the app right after Razorpay Checkout resolves. Verifies the
// signature, then optimistically marks the subscription active so the UI can
// update immediately - the webhook reconciles authoritative status/dates
// shortly after regardless of whether this call ever reaches the server.
async function verifyAndRecordPayment({ razorpayPaymentId, razorpaySubscriptionId, razorpaySignature }) {
  const isValid = razorpayService.verifyPaymentSignature({ razorpayPaymentId, razorpaySubscriptionId, razorpaySignature });
  if (!isValid) {
    throw new ApiError(400, 'Payment signature verification failed.', 'INVALID_SIGNATURE');
  }

  const subscription = await Subscription.findOne({ razorpaySubscriptionId });
  if (!subscription) {
    throw new ApiError(404, 'Subscription not found.', 'NOT_FOUND');
  }

  subscription.status = 'active';
  subscription.paidCount += 1;
  await subscription.save();

  let method = 'other';
  try {
    const payment = await razorpayService.fetchPayment(razorpayPaymentId);
    method = payment.method;
  } catch {
    // Best-effort only - the transaction is still recorded with method 'other'.
  }

  const transaction = await recordTransactionFromPayment({
    customerId: subscription.customerId,
    subscriptionId: subscription._id,
    razorpayPaymentId,
    status: 'captured',
    method,
  });

  return { subscription, transaction };
}

async function getActiveSubscriptionForCustomer(customerId) {
  return Subscription.findOne({ customerId }).sort({ createdAt: -1 });
}

// Applies a Razorpay webhook event to local state. This is the authoritative
// path for renewal cycles, which happen automatically with the app closed -
// the app's own /verify call (above) only covers the first, in-app charge.
async function applyWebhookEvent(event) {
  const subEntity = event.payload?.subscription?.entity;
  const paymentEntity = event.payload?.payment?.entity;

  if (subEntity) {
    await Subscription.findOneAndUpdate(
      { razorpaySubscriptionId: subEntity.id },
      {
        $set: {
          status: subEntity.status,
          currentStart: subEntity.current_start ? new Date(subEntity.current_start * 1000) : null,
          currentEnd: subEntity.current_end ? new Date(subEntity.current_end * 1000) : null,
          chargeAt: subEntity.charge_at ? new Date(subEntity.charge_at * 1000) : null,
          totalCount: subEntity.total_count ?? null,
          paidCount: subEntity.paid_count ?? 0,
        },
      }
    );
  }

  if (paymentEntity && subEntity) {
    const subscription = await Subscription.findOne({ razorpaySubscriptionId: subEntity.id });
    if (subscription) {
      await recordTransactionFromPayment({
        customerId: subscription.customerId,
        subscriptionId: subscription._id,
        razorpayPaymentId: paymentEntity.id,
        status: event.event === 'payment.failed' ? 'failed' : 'captured',
        method: paymentEntity.method,
      });
    }
  }
}

module.exports = {
  createSubscriptionForCustomer,
  verifyAndRecordPayment,
  recordTransactionFromPayment,
  getActiveSubscriptionForCustomer,
  applyWebhookEvent,
};
