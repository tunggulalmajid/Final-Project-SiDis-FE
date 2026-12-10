import apiClient from './apiClient';

export const masterService = {
  // Wilayah Kabupaten Jember
  listKecamatan() {
    return apiClient.get('/api/v1/master/regions/kecamatan');
  },
  listDesa(params = {}) {
    return apiClient.get('/api/v1/master/regions/desa', { params });
  },

  // Puskesmas
  listPuskesmas(params = {}) {
    return apiClient.get('/api/v1/master/puskesmas', { params });
  },
  createPuskesmas(payload) {
    return apiClient.post('/api/v1/master/puskesmas', payload);
  },
  updatePuskesmas(uuid, payload) {
    return apiClient.patch(`/api/v1/master/puskesmas/${uuid}`, payload);
  },
  deletePuskesmas(uuid) {
    return apiClient.delete(`/api/v1/master/puskesmas/${uuid}`);
  },

  // Posyandu
  listPosyandu(params = {}) {
    return apiClient.get('/api/v1/master/posyandu', { params });
  },
  createPosyandu(payload) {
    return apiClient.post('/api/v1/master/posyandu', payload);
  },
  updatePosyandu(uuid, payload) {
    return apiClient.patch(`/api/v1/master/posyandu/${uuid}`, payload);
  },
  deletePosyandu(uuid) {
    return apiClient.delete(`/api/v1/master/posyandu/${uuid}`);
  },

  // Users / Petugas
  listUsers(params = {}) {
    return apiClient.get('/api/v1/master/users', { params });
  },
  createUser(payload) {
    return apiClient.post('/api/v1/master/users', payload);
  },

  // Balita
  listBalita(params = {}) {
    return apiClient.get('/api/v1/master/balita', { params });
  },
  getBalita(uuid) {
    return apiClient.get(`/api/v1/master/balita/${uuid}`);
  },
  createBalita(payload) {
    return apiClient.post('/api/v1/master/balita', payload);
  },
  updateBalita(uuid, payload) {
    return apiClient.patch(`/api/v1/master/balita/${uuid}`, payload);
  },
  deleteBalita(uuid) {
    return apiClient.delete(`/api/v1/master/balita/${uuid}`);
  }
};
