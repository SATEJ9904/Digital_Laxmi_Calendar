import { API_BASE_URL } from '../config';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json || json.success === false) {
    throw new Error(json?.error?.message || 'Something went wrong. Please try again.');
  }
  return json.data;
}

export const subscriptionApi = {
  upsertProfile: (profile) =>
    request('/customers/profile', { method: 'POST', body: JSON.stringify(profile) }),
  createSubscription: (customerId) =>
    request('/subscriptions', { method: 'POST', body: JSON.stringify({ customerId }) }),
  verifyPayment: (payload) =>
    request('/subscriptions/verify', { method: 'POST', body: JSON.stringify(payload) }),
};
