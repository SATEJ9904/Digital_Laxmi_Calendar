// One-time setup: creates the single yearly plan every customer subscribes to,
// and prints the plan_id to paste into .env as RAZORPAY_PLAN_ID.
//
// Run with: node src/scripts/createRazorpayPlan.js
//
// Razorpay has no "find plan by name" API, so this refuses to run again once
// RAZORPAY_PLAN_ID is already set - re-running would create a second, orphaned
// plan that new subscriptions wouldn't use anyway (the app only ever reads
// config.razorpay.planId).
const config = require('../config/env');
const razorpayService = require('../services/razorpayService');
const pricingService = require('../services/pricingService');

async function main() {
  if (config.razorpay.planId) {
    console.log(`RAZORPAY_PLAN_ID is already set (${config.razorpay.planId}) - nothing to do.`);
    console.log('Delete it from .env first if you deliberately want to create a new plan.');
    return;
  }

  const pricing = pricingService.computeSubscriptionPricing();
  const amountInPaise = Math.round(pricing.totalAmount * 100);

  console.log('Creating Razorpay plan with pricing breakdown:');
  console.log(pricing);

  const plan = await razorpayService.createPlan({ amountInPaise, currency: pricing.currency });

  console.log('\nPlan created:', plan.id);
  console.log('\nAdd this to your .env, then restart the server:');
  console.log(`RAZORPAY_PLAN_ID=${plan.id}`);
}

main().catch((err) => {
  console.error('Failed to create Razorpay plan:', err.message || err);
  process.exit(1);
});
