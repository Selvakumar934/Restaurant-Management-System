import api from './api';

const feedbackAPI = {
  getAll: (params) => api.get('/feedback', { params }),
  getById: (id) => api.get(`/feedback/${id}`),
  create: (data) => api.post('/feedback', data),
  respond: (id, data) => api.post(`/feedback/${id}/respond`, data),
  updateStatus: (id, data) => api.patch(`/feedback/${id}/status`, data),
  getStats: () => api.get('/feedback/stats'),
};

export default feedbackAPI;
