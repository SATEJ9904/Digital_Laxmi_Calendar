const mongoose = require('mongoose');

// Mirrors a Razorpay Subscription (recurring, mandate-based - see razorpayService).
// Status values match Razorpay's own subscription entity states 1:1 so webhook
// events can be applied without any translation layer.
const subscriptionSchema = new mongoose.Schema(
  {
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
    razorpaySubscriptionId: { type: String, required: true, unique: true },
    razorpayPlanId: { type: String, required: true },
    status: {
      type: String,
      enum: ['created', 'authenticated', 'active', 'pending', 'halted', 'cancelled', 'completed', 'expired'],
      default: 'created',
    },
    currentStart: { type: Date, default: null },
    currentEnd: { type: Date, default: null },
    chargeAt: { type: Date, default: null },
    totalCount: { type: Number, default: null },
    paidCount: { type: Number, default: 0 },
    shortUrl: { type: String, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Subscription', subscriptionSchema);
