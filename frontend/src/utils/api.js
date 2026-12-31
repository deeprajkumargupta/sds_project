import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ceh_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !window.location.pathname.startsWith('/login')) {
      const hasToken = Boolean(localStorage.getItem('ceh_token'));
      if (hasToken) {
        localStorage.removeItem('ceh_token');
        localStorage.removeItem('ceh_user');
      }
    }
    return Promise.reject(error);
  }
);

export const getBackendUrl = (path = '') => {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const base = import.meta.env.VITE_BACKEND_URL || '';
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
};

export default api;
