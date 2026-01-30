import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://project-backend-2-n61x.onrender.com';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      // Try standard Bearer first
      config.headers.Authorization = `Bearer ${token}`;
      // Fallback: some backends expect 'x-auth-token' or plain token
      // config.headers['x-auth-token'] = token;
      // config.headers['token'] = token;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Add response interceptor to handle 401/403/500 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.error('401 Unauthorized. Token sent:', localStorage.getItem('token'));
      console.error('Request URL:', error.config?.url);
      console.error('Request headers:', error.config?.headers);
      // Clear token and redirect to login
      localStorage.removeItem('token');
    } else if (error.response?.status === 403) {
      console.error('403 Forbidden. Request details:');
      console.error('URL:', error.config?.url);
      console.error('Method:', error.config?.method);
      console.error('Token exists:', !!localStorage.getItem('token'));
      console.error('Headers:', error.config?.headers);
      console.error('Response:', error.response?.data);
    } else if (error.response?.status === 500) {
      console.error('500 Internal Server Error:');
      console.error('URL:', error.config?.url);
      console.error('Method:', error.config?.method);
      console.error('Request body:', error.config?.data);
      console.error('Response:', error.response?.data);
    }
    return Promise.reject(error);
  }
);

export default api;
