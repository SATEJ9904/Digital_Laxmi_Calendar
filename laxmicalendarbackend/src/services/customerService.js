const Customer = require('../models/Customer');
const ApiError = require('../utils/ApiError');

// Called when the app's profile modal is saved - creates the customer on first
// use, or refreshes their details on later visits. Keyed by mobile number since
// there is no OTP/login step to key off of instead (see SubscriptionScreen).
async function upsertProfile({ fullName, mobile, email, state }) {
  return Customer.findOneAndUpdate(
    { mobile },
    { $set: { fullName, email, state } },
    { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true }
  );
}

async function getByIdOrThrow(customerId) {
  const customer = await Customer.findById(customerId);
  if (!customer) {
    throw new ApiError(404, 'Customer not found.', 'NOT_FOUND');
  }
  return customer;
}

async function getByMobile(mobile) {
  return Customer.findOne({ mobile });
}

module.exports = { upsertProfile, getByIdOrThrow, getByMobile };
