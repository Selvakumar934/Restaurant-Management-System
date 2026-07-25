import api from './api';

const staffAPI = {
  getAll: (params) => api.get('/staff', { params }),
  getById: (id) => api.get(`/staff/${id}`),
  create: (data) => api.post('/staff', data),
  update: (id, data) => api.put(`/staff/${id}`, data),
  delete: (id) => api.delete(`/staff/${id}`),
  markAttendance: (id, data) => api.post(`/staff/${id}/attendance`, data),
  getAttendance: (params) => api.get('/staff/attendance', { params }),
  getStats: () => api.get('/staff/stats'),
};

export default staffAPI;
