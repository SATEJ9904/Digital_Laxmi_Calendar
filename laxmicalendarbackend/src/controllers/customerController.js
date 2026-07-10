const customerService = require('../services/customerService');
const ApiError = require('../utils/ApiError');
const { sendSuccess } = require('../utils/ApiResponse');

const upsertProfile = async (req, res) => {
  const { fullName, mobile, email, state } = req.body;
  const customer = await customerService.upsertProfile({ fullName, mobile, email, state });
  sendSuccess(res, 200, { customer }, 'Profile saved.');
};

const getProfileByMobile = async (req, res) => {
  const customer = await customerService.getByMobile(req.params.mobile);
  if (!customer) {
    throw new ApiError(404, 'No profile found for this mobile number.', 'NOT_FOUND');
  }
  sendSuccess(res, 200, { customer });
};

module.exports = { upsertProfile, getProfileByMobile };
