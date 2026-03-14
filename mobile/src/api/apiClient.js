import axios from 'axios';

/**
 * Function 7.3: Real API connection configured for mobile
 * Function 7.4: Timeout and error handling for unreliable connections
 */
const API_URL = 'http://localhost:4000/api'; // Change to your server IP for device testing

const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Store token in memory (mobile uses Bearer token, not cookies)
let authToken = null;

export const setAuthToken = (token) => {
  authToken = token;
};

export const clearAuthToken = () => {
  authToken = null;
};

// Attach auth token to every request
apiClient.interceptors.request.use((config) => {
  if (authToken) {
    config.headers.Authorization = `Bearer ${authToken}`;
  }
  return config;
});

// Handle 401 globally — clear full auth state so user returns to login
apiClient.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      clearAuthToken();
      // Dynamically import to avoid circular dependency
      const { useAuthStore } = require('../store/authStore');
      useAuthStore.getState().clearAuth();
    }
    return Promise.reject(err);
  }
);

export default apiClient;
