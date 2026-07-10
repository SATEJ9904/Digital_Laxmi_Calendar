const config = require('../config/env');

function round2(amount) {
  return Math.round(amount * 100) / 100;
}

// Grosses the fixed base price up so that once Razorpay deducts its fee from
// whatever is actually charged, the merchant still nets basePrice*(1+gstRate)
// - i.e. the customer bears both GST and the Razorpay fee in full.
//
// Caveat: Razorpay's real fee depends on the payment method the customer picks
// *during* checkout (UPI vs card vs netbanking), which isn't known until after
// the charge amount is already fixed. RAZORPAY_FEE_RATE is therefore a
// configurable blended estimate (default 2% + 18% GST-on-that-fee = 2.36%),
// not a true per-method figure. Tune it from actual Razorpay settlement
// reports; there is no standard-checkout way to charge the exact per-method
// fee without knowing the method in advance.
function computeSubscriptionPricing() {
  const { basePrice, gstRate, razorpayFeeRate } = config.subscription;

  const gstAmount = round2(basePrice * gstRate);
  const netOfFee = basePrice + gstAmount;
  const totalAmount = round2(netOfFee / (1 - razorpayFeeRate));
  const razorpayFeeAmount = round2(totalAmount - netOfFee);

  return {
    basePrice,
    gstRate,
    gstAmount,
    razorpayFeeAmount,
    totalAmount,
    currency: 'INR',
  };
}

module.exports = { computeSubscriptionPricing, round2 };
