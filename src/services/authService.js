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
  updateProfile(payload) {
    return apiClient.patch('/api/v1/auth/me', payload);
  },
  updatePassword(payload) {
    return apiClient.patch('/api/v1/auth/me/password', payload);
  },
  logout() {
    return apiClient.post('/api/v1/auth/logout');
  }
};
