import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('userRole');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout')
};

// Donation APIs
export const donationAPI = {
  getAll: (params) => api.get('/donations', { params }),
  getById: (id) => api.get(`/donations/${id}`),
  create: (data) => api.post('/donations', data),
  update: (id, data) => api.put(`/donations/${id}`, data),
  delete: (id) => api.delete(`/donations/${id}`),
  getMyDonations: () => api.get('/donations/my-donations')
};

// Category APIs
export const categoryAPI = {
  getAll: () => api.get('/categories')
};

// Request APIs
export const requestAPI = {
  create: (data) => api.post('/requests', data),
  getMyRequests: () => api.get('/requests/my-requests'),
  getReceivedRequests: () => api.get('/requests/received'),
  approve: (id) => api.put(`/requests/${id}/approve`),
  reject: (id) => api.put(`/requests/${id}/reject`),
  cancel: (id) => api.delete(`/requests/${id}`)
};

// Admin APIs
export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getAllUsers: () => api.get('/admin/users'),
  getAllDonors: () => api.get('/admin/donors'),
  getAllOrganizations: (params) => api.get('/admin/organizations', { params }),
  getAllDonations: (params) => api.get('/admin/donations', { params }),
  verifyOrganization: (id) => api.put(`/admin/organizations/${id}/verify`),
  rejectOrganization: (id, data) => api.put(`/admin/organizations/${id}/reject`, data),
  removeDonation: (id) => api.delete(`/admin/donations/${id}`),
  getReports: () => api.get('/admin/reports/donations')
};

export default api;