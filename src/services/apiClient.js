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

    const hadToken = Boolean(localStorage.getItem('posyandu_token'));
    const publicPaths = ['/', '/login', '/register', '/artikel'];
    const isOnPublicPage = publicPaths.some(
      (p) => window.location.pathname === p || window.location.pathname.startsWith('/artikel/')
    );

    const isAuthAttempt =
      error.config?.url?.includes('/auth/login') ||
      error.config?.url?.includes('/auth/me/password');

    if (status === 401 && hadToken && !isAuthAttempt) {
      localStorage.removeItem('posyandu_token');
      localStorage.removeItem('posyandu_user');
      if (!isOnPublicPage) {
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
