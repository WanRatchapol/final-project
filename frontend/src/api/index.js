import axiosInstance from './axiosInstance';

/**
 * Auth API — wraps all /api/auth endpoints.
 * All functions return the axios response data.
 * Used by useAuth hook and AuthContext. (Functions 1.2, 2.1)
 */

export const authApi = {
  register: (data) => axiosInstance.post('/auth/register', data),
  login:    (data) => axiosInstance.post('/auth/login', data),
  logout:   ()     => axiosInstance.post('/auth/logout'),
  getMe:    ()     => axiosInstance.get('/auth/me'),
  updateMe: (data) => axiosInstance.patch('/auth/me', data),
  changePassword: (data) => axiosInstance.patch('/auth/change-password', data),
  getUsers:    ()      => axiosInstance.get('/auth/users'),
  searchUsers: (email) => axiosInstance.get('/auth/users/search', { params: { email } }),
};

export const tripApi = {
  getTrips:    (params) => axiosInstance.get('/trips', { params }),
  getTrip:     (id)     => axiosInstance.get(`/trips/${id}`),
  createTrip:  (data)   => axiosInstance.post('/trips', data),
  updateTrip:  (id, data) => axiosInstance.patch(`/trips/${id}`, data),
  deleteTrip:  (id)     => axiosInstance.delete(`/trips/${id}`),
  addMember:   (id, userId) => axiosInstance.post(`/trips/${id}/members`, { userId }),
  removeMember:(id, userId) => axiosInstance.delete(`/trips/${id}/members/${userId}`),
};

export const expenseApi = {
  getExpenses:    (tripId, params) => axiosInstance.get(`/trips/${tripId}/expenses`, { params }),
  getExpense:     (tripId, id)     => axiosInstance.get(`/trips/${tripId}/expenses/${id}`),
  createExpense:  (tripId, data)   => axiosInstance.post(`/trips/${tripId}/expenses`, data),
  updateExpense:  (tripId, id, data) => axiosInstance.patch(`/trips/${tripId}/expenses/${id}`, data),
  deleteExpense:  (tripId, id)     => axiosInstance.delete(`/trips/${tripId}/expenses/${id}`),
  settleExpense:  (tripId, id, userId) => axiosInstance.patch(`/trips/${tripId}/expenses/${id}/settle`, { userId }),
};

export const settlementApi = {
  getSettlement:  (tripId) => axiosInstance.get(`/trips/${tripId}/settlement`),
  getMemberSummary:(tripId) => axiosInstance.get(`/trips/${tripId}/settlement/summary`),
};

export const currencyApi = {
  getRates:    (base = 'USD') => axiosInstance.get('/currency/rates', { params: { base } }),
  convertAmount: (data)       => axiosInstance.post('/currency/convert', data),
};

export const systemApi = {
  getSystemInfo: () => axiosInstance.get('/system/info'),
  healthCheck:   () => axiosInstance.get('/system/health'),
};
