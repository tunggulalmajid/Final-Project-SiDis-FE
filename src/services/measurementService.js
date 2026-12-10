import apiClient from './apiClient';

export const measurementService = {
  listSchedules(params = {}) {
    return apiClient.get('/api/v1/schedules', { params });
  },
  createSchedule(payload) {
    return apiClient.post('/api/v1/schedules', payload);
  },
  updateSchedule(uuid, payload) {
    return apiClient.patch(`/api/v1/schedules/${uuid}`, payload);
  },
  recordMeasurement(payload) {
    return apiClient.post('/api/v1/measurements', payload);
  },
  getKmsHistory(balitaUuid) {
    return apiClient.get(`/api/v1/measurements/balita/${balitaUuid}/kms`);
  },
  calculateNutrition(payload) {
    return apiClient.post('/api/v1/nutrition/calculate', payload);
  },
  listSimulations(params = {}) {
    return apiClient.get('/api/v1/nutrition/simulations', { params });
  }
};
