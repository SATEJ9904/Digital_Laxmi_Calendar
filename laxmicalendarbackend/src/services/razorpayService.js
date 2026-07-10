const Razorpay = require('razorpay');
const crypto = require('crypto');
const config = require('../config/env');
const ApiError = require('../utils/ApiError');

let client = null;
function getClient() {
  if (!config.razorpay.keyId || !config.razorpay.keySecret) {
    throw new ApiError(500, 'Razorpay is not configured on the server.', 'RAZORPAY_NOT_CONFIGURED');
  }
  if (!client) {
    client = new Razorpay({ key_id: config.razorpay.keyId, key_secret: config.razorpay.keySecret });
  }
  return client;
}

// One-time setup - see src/scripts/createRazorpayPlan.js. `amountInPaise` should
// be the customer-facing total (base + GST + Razorpay fee), since Razorpay
// charges the plan's face amount on every cycle.
async function createPlan({ amountInPaise, currency = 'INR' }) {
  const razorpay = getClient();
  return razorpay.plans.create({
    period: 'yearly',
    interval: 1,
    item: {
      name: 'Laxmi Panchang - Annual Subscription',
      amount: amountInPaise,
      currency,
    },
  });
}

async function createCustomer({ name, email, contact }) {
  const razorpay = getClient();
  return razorpay.customers.create({ name, email, contact, fail_existing: '0' });
}

// total_count is deliberately large (100 yearly cycles = a century) so the
// mandate keeps auto-renewing indefinitely until the customer or admin cancels
// it, rather than silently expiring after a fixed number of years.
async function createSubscription({ planId, razorpayCustomerId, notes }) {
  const razorpay = getClient();
  return razorpay.subscriptions.create({
    plan_id: planId,
    customer_notify: 1,
    total_count: 100,
    customer_id: razorpayCustomerId,
    notes,
  });
}

async function fetchPayment(paymentId) {
  const razorpay = getClient();
  return razorpay.payments.fetch(paymentId);
}

// Verifies the signature Razorpay Checkout hands back to the client after a
// successful mandate authorization (subscriptions use razorpay_subscription_id
// in place of the one-time-order flow's razorpay_order_id).
function verifyPaymentSignature({ razorpayPaymentId, razorpaySubscriptionId, razorpaySignature }) {
  const expected = crypto
    .createHmac('sha256', config.razorpay.keySecret)
    .update(`${razorpayPaymentId}|${razorpaySubscriptionId}`)
    .digest('hex');
  return expected === razorpaySignature;
}

// Verifies the X-Razorpay-Signature header on incoming webhook requests. Must
// be computed over the *raw* request body - see the raw-body mount in app.js.
function verifyWebhookSignature(rawBody, signatureHeader) {
  if (!config.razorpay.webhookSecret) {
    throw new ApiError(500, 'RAZORPAY_WEBHOOK_SECRET is not configured on the server.', 'RAZORPAY_NOT_CONFIGURED');
  }
  const expected = crypto
    .createHmac('sha256', config.razorpay.webhookSecret)
    .update(rawBody)
    .digest('hex');
  return expected === signatureHeader;
}

module.exports = {
  createPlan,
  createCustomer,
  createSubscription,
  fetchPayment,
  verifyPaymentSignature,
  verifyWebhookSignature,
};
