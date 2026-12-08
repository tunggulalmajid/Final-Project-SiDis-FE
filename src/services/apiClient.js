import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_GATEWAY_URL || 'http://localhost:8000';

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('posyandu_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status;
    const payload = error.response?.data;

    if (status === 401 && !error.config?.url?.includes('/auth/login')) {
      localStorage.removeItem('posyandu_token');
      localStorage.removeItem('posyandu_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    const message =
      payload?.message ||
      error.message ||
      'Terjadi kesalahan saat menghubungi server.';

    return Promise.reject({
      status,
      message,
      errors: payload?.errors || null
    });
  }
);

export default apiClient;
