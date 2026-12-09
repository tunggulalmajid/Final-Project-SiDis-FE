import apiClient from './apiClient';

export const contentService = {
  listArticles(params = {}) {
    return apiClient.get('/api/v1/articles', { params });
  },
  getArticle(slugOrUuid) {
    return apiClient.get(`/api/v1/articles/${slugOrUuid}`);
  },
  createArticle(payload) {
    return apiClient.post('/api/v1/articles', payload);
  },
  updateArticle(slugOrUuid, payload) {
    return apiClient.patch(`/api/v1/articles/${slugOrUuid}`, payload);
  },
  deleteArticle(slugOrUuid) {
    return apiClient.delete(`/api/v1/articles/${slugOrUuid}`);
  },
  uploadThumbnail(file) {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post('/api/v1/articles/upload-thumbnail', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  listNotifications() {
    return apiClient.get('/api/v1/notifications');
  },
  markNotificationRead(uuid) {
    return apiClient.patch(`/api/v1/notifications/${uuid}/read`);
  },
  markAllNotificationsRead() {
    return apiClient.patch('/api/v1/notifications/read-all');
  }
};
