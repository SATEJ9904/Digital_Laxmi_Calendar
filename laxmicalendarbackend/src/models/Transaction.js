const mongoose = require('mongoose');

// One row per captured/failed Razorpay payment against a Subscription - the
// admin-facing "transactions" ledger. Amounts are stored in rupees (not paise)
// for readability; pricingService is the single source of truth for the split.
const transactionSchema = new mongoose.Schema(
  {
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
    subscriptionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subscription', required: true, index: true },
    razorpayPaymentId: { type: String, required: true, unique: true },
    razorpayInvoiceId: { type: String, default: null },

    basePrice: { type: Number, required: true },
    gstRate: { type: Number, required: true },
    gstAmount: { type: Number, required: true },
    razorpayFeeAmount: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },

    status: { type: String, enum: ['captured', 'failed', 'refunded'], required: true },
    method: { type: String, enum: ['card', 'upi', 'netbanking', 'wallet', 'emi', 'other'], default: 'other' },
    capturedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Transaction', transactionSchema);
