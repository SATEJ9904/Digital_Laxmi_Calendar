const adminSubscriptionService = require('../services/adminSubscriptionService');
const { sendSuccess } = require('../utils/ApiResponse');

const listSubscriptions = async (req, res) => {
  const result = await adminSubscriptionService.listSubscriptions(req.query);
  sendSuccess(res, 200, result);
};

const listTransactions = async (req, res) => {
  const result = await adminSubscriptionService.listTransactions(req.query);
  sendSuccess(res, 200, result);
};

const getStats = async (req, res) => {
  const stats = await adminSubscriptionService.getStats();
  sendSuccess(res, 200, { stats });
};

module.exports = { listSubscriptions, listTransactions, getStats };
