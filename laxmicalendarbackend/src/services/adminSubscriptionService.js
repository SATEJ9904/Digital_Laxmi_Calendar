const Subscription = require('../models/Subscription');
const Transaction = require('../models/Transaction');

const DEFAULT_LIMIT = 20;

function paginationOf(query) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || DEFAULT_LIMIT));
  return { page, limit, skip: (page - 1) * limit };
}

async function listSubscriptions(query) {
  const { page, limit, skip } = paginationOf(query);
  const filter = query.status ? { status: query.status } : {};

  const [items, total] = await Promise.all([
    Subscription.find(filter)
      .populate('customerId', 'fullName mobile email state')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Subscription.countDocuments(filter),
  ]);

  return { items, total, page, limit };
}

async function listTransactions(query) {
  const { page, limit, skip } = paginationOf(query);
  const filter = {};
  if (query.subscriptionId) filter.subscriptionId = query.subscriptionId;
  if (query.customerId) filter.customerId = query.customerId;
  if (query.status) filter.status = query.status;

  const [items, total] = await Promise.all([
    Transaction.find(filter)
      .populate('customerId', 'fullName mobile email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Transaction.countDocuments(filter),
  ]);

  return { items, total, page, limit };
}

async function getStats() {
  const [byStatus, revenue] = await Promise.all([
    Subscription.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Transaction.aggregate([
      { $match: { status: 'captured' } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          totalGst: { $sum: '$gstAmount' },
          totalRazorpayFees: { $sum: '$razorpayFeeAmount' },
          count: { $sum: 1 },
        },
      },
    ]),
  ]);

  const statusCounts = byStatus.reduce((acc, row) => ({ ...acc, [row._id]: row.count }), {});
  const totals = revenue[0] || { totalRevenue: 0, totalGst: 0, totalRazorpayFees: 0, count: 0 };

  return {
    activeCount: statusCounts.active || 0,
    cancelledCount: statusCounts.cancelled || 0,
    haltedCount: statusCounts.halted || 0,
    otherCount: Object.entries(statusCounts)
      .filter(([status]) => !['active', 'cancelled', 'halted'].includes(status))
      .reduce((sum, [, count]) => sum + count, 0),
    totalSubscriptions: Object.values(statusCounts).reduce((sum, count) => sum + count, 0),
    totalRevenue: totals.totalRevenue,
    totalGst: totals.totalGst,
    totalRazorpayFees: totals.totalRazorpayFees,
    capturedTransactionCount: totals.count,
  };
}

module.exports = { listSubscriptions, listTransactions, getStats };
