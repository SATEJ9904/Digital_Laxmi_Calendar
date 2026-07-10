import axiosClient from './axiosClient';

const BASE = '/admin';

export const authApi = {
  getSetupStatus: () => axiosClient.get(`${BASE}/setup-status`),
  register: (payload) => axiosClient.post(`${BASE}/register`, payload),
  login: (payload) => axiosClient.post(`${BASE}/login`, payload),
  logout: () => axiosClient.post(`${BASE}/logout`),
  getProfile: () => axiosClient.get(`${BASE}/profile`),
  forgotPassword: (payload) => axiosClient.post(`${BASE}/forgot-password`, payload),
  verifyOtp: (payload) => axiosClient.post(`${BASE}/verify-otp`, payload),
  resetPassword: (payload) => axiosClient.post(`${BASE}/reset-password`, payload),
};

export default authApi;
