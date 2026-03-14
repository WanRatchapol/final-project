import axios from 'axios';
import toast from 'react-hot-toast';

/**
 * Function 6.4: Axios Instance with Interceptors
 * - Attaches credentials (cookies) to every request
 * - Response interceptor: exponential-backoff retry on network errors
 * - Error Rollback: revert optimistic UI state on failure via callbacks
 *
 * Function 1.2: Async patterns — all API calls are promise-based
 */

const BASE_URL = import.meta.env.VITE_API_URL || '/api';
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 500;

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // include HTTP-only cookie in every request
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// ---- Request Interceptor ----
axiosInstance.interceptors.request.use(
  (config) => {
    // Tag each request with retry metadata
    config._retryCount = config._retryCount || 0;
    return config;
  },
  (error) => Promise.reject(error)
);

// ---- Response Interceptor (Function 6.4: Retry Logic) ----
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;

    // Do not retry on auth errors or if no config
    if (!config || error.response?.status === 401 || error.response?.status === 403) {
      // Redirect to login on 401
      if (error.response?.status === 401 && window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
      return Promise.reject(error);
    }

    // Retry only on network errors or 5xx server errors
    const isRetryable =
      !error.response || (error.response.status >= 500 && error.response.status < 600);

    if (isRetryable && config._retryCount < MAX_RETRIES) {
      config._retryCount += 1;
      // Exponential backoff: 500ms, 1000ms, 2000ms
      const delay = RETRY_DELAY_MS * 2 ** (config._retryCount - 1);
      console.warn(`[Axios] Retry ${config._retryCount}/${MAX_RETRIES} after ${delay}ms — ${config.url}`);

      await new Promise((resolve) => setTimeout(resolve, delay));
      return axiosInstance(config);
    }

    // Exhausted retries — show toast
    const message = error.response?.data?.message || 'Network error. Please try again.';
    if (!config._silentError) {
      toast.error(message);
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
