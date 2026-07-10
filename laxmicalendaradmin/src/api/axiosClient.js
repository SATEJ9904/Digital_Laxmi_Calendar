import axios from 'axios';

const MUTATING_METHODS = ['post', 'put', 'patch', 'delete'];

function getCookie(name) {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

const axiosClient = axios.create({
  baseURL: process.env.REACT_APP_API_BASE_URL,
  withCredentials: true,
});

axiosClient.interceptors.request.use((config) => {
  if (MUTATING_METHODS.includes((config.method || '').toLowerCase())) {
    const csrfToken = getCookie('csrfToken');
    if (csrfToken) {
      config.headers['X-CSRF-Token'] = csrfToken;
    }
  }
  return config;
});

// Registered once by AuthContext (this plain module can't call useNavigate/context
// directly), invoked when a silent refresh attempt itself fails.
let onSessionExpired = null;
export function setSessionExpiredHandler(fn) {
  onSessionExpired = fn;
}

let isRefreshing = false;
let pendingQueue = [];

function resolveQueue() {
  pendingQueue.forEach((resolve) => resolve());
  pendingQueue = [];
}

function rejectQueue() {
  pendingQueue.forEach((resolve) => resolve());
  pendingQueue = [];
}

axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { config: originalRequest, response } = error;
    const errorCode = response?.data?.error?.code;
    const isExpired = response?.status === 401 && errorCode === 'TOKEN_EXPIRED';
    const isRefreshCall = originalRequest?.url?.includes('/refresh-token');

    if (isExpired && originalRequest && !originalRequest._retry && !isRefreshCall) {
      originalRequest._retry = true;

      if (isRefreshing) {
        // A refresh is already in flight; wait for it, then retry this request too.
        await new Promise((resolve) => pendingQueue.push(resolve));
        return axiosClient(originalRequest);
      }

      isRefreshing = true;
      try {
        await axiosClient.post('/admin/refresh-token');
        isRefreshing = false;
        resolveQueue();
        return axiosClient(originalRequest);
      } catch (refreshError) {
        isRefreshing = false;
        rejectQueue();
        onSessionExpired?.();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosClient;
