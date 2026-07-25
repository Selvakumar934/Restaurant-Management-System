import api from './api';

const bookingAPI = {
  getAll: (params) => api.get('/bookings', { params }),
  getById: (id) => api.get(`/bookings/${id}`),
  create: (data) => api.post('/bookings', data),
  updateStatus: (id, data) => api.patch(`/bookings/${id}/status`, data),
  cancel: (id, data) => api.post(`/bookings/${id}/cancel`, data),
  checkAvailability: (params) => api.get('/bookings/availability', { params }),
  getToday: () => api.get('/bookings/today'),
};

export default bookingAPI;
