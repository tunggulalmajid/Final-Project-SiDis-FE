import apiClient from './apiClient';

export const authService = {
  login(payload) {
    return apiClient.post('/api/v1/auth/login', payload);
  },
  register(payload) {
    return apiClient.post('/api/v1/auth/register', payload);
  },
  getProfile() {
    return apiClient.get('/api/v1/auth/me');
  },
  logout() {
    return apiClient.post('/api/v1/auth/logout');
  }
};
