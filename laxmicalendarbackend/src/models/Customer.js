const mongoose = require('mongoose');

// The consumer-facing counterpart to Admin. There is no OTP/password verification
// on this profile (see subscriptionController) - it exists purely to give a
// Subscription/Transaction something to point at, keyed by mobile number.
const customerSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, unique: true, trim: true, match: /^[6-9]\d{9}$/ },
    email: { type: String, required: true, trim: true, lowercase: true },
    state: { type: String, required: true, trim: true },
    razorpayCustomerId: { type: String, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Customer', customerSchema);
