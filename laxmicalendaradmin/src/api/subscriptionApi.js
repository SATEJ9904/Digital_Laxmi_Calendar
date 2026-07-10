import axiosClient from './axiosClient';

export const subscriptionApi = {
  getPricing: () => axiosClient.get('/subscriptions/pricing'),
  listSubscriptions: (params) => axiosClient.get('/admin/subscriptions', { params }),
  getStats: () => axiosClient.get('/admin/subscriptions/stats'),
  listTransactions: (params) => axiosClient.get('/admin/transactions', { params }),
};

export default subscriptionApi;
