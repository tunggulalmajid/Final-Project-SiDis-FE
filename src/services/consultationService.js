import apiClient from './apiClient';

export const consultationService = {
  listConsultations(params = {}) {
    return apiClient.get('/api/v1/consultations', { params });
  },
  getConsultation(uuid) {
    return apiClient.get(`/api/v1/consultations/${uuid}`);
  },
  createConsultation(payload) {
    return apiClient.post('/api/v1/consultations', payload);
  },
  confirmConsultation(uuid, payload) {
    return apiClient.patch(`/api/v1/consultations/${uuid}/confirm`, payload);
  },
  rejectConsultation(uuid, payload) {
    return apiClient.patch(`/api/v1/consultations/${uuid}/reject`, payload);
  },
  recordFollowUp(uuid, payload) {
    return apiClient.post(`/api/v1/consultations/${uuid}/follow-up`, payload);
  },
  getRegionalSummary(params = {}) {
    return apiClient.get('/api/v1/reports/summary', { params });
  }
};
