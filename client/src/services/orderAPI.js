import api from './api';

const orderAPI = {
  getAll: (params) => api.get('/orders', { params }),
  getById: (id) => api.get(`/orders/${id}`),
  create: (data) => api.post('/orders', data),
  updateStatus: (id, data) => api.patch(`/orders/${id}/status`, data),
  cancel: (id, data) => api.post(`/orders/${id}/cancel`, data),
  getByNumber: (number) => api.get(`/orders/number/${number}`),
  getByCustomer: (customerId, params) => api.get(`/orders/customer/${customerId}`, { params }),
  getToday: () => api.get('/orders/today'),
  getStats: () => api.get('/orders/stats'),
};

export default orderAPI;
