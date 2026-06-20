// ============================================================
// services/api.js — Axios API Client
// ============================================================
// WHAT IS AXIOS?
// Axios is like a "messenger" that sends HTTP requests from
// React to your Express backend. It wraps the native fetch API
// with extra features like automatic JSON parsing, interceptors.
//
// INTERCEPTORS = automatic actions before/after every request
// Example: Always attach the JWT token to every request header
//          so you don't have to write that code everywhere.
// ============================================================

import axios from 'axios';

// Base URL — all requests will prepend this
const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' }
});

// ── REQUEST INTERCEPTOR ───────────────────────────────────────
// Runs before EVERY request goes out
// Automatically adds "Authorization: Bearer <token>" header
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── RESPONSE INTERCEPTOR ──────────────────────────────────────
// Runs after every response comes back
// If 401 (unauthorized/expired) → auto-logout and redirect to login
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ── AUTH ENDPOINTS ────────────────────────────────────────────
export const authAPI = {
  register:      (data) => API.post('/auth/register', data),
  login:         (data) => API.post('/auth/login', data),
  logout:        ()     => API.post('/auth/logout'),
  forgotPassword:(data) => API.post('/auth/forgot-password', data),
  resetPassword: (data) => API.post('/auth/reset-password', data),
};

// ── USER ENDPOINTS ────────────────────────────────────────────
export const userAPI = {
  getProfile:        ()       => API.get('/users/profile'),
  getDashboardStats: ()       => API.get('/users/dashboard/stats'),
  getUsers:          ()       => API.get('/users'),
  updateUser:        (id, d)  => API.put(`/users/${id}`, d),
  deleteUser:        (id)     => API.delete(`/users/${id}`),
};

export default API;