import api from './api';

const billingAPI = {
  getAll: (params) => api.get('/billing', { params }),
  getById: (id) => api.get(`/billing/${id}`),
  create: (data) => api.post('/billing', data),
  getByOrder: (orderId) => api.get(`/billing/order/${orderId}`),
  processPayment: (data) => api.post('/billing/payment', data),
  processRefund: (data) => api.post('/billing/refund', data),
  sendEmail: (id) => api.post(`/billing/${id}/send-email`),
  getStats: () => api.get('/billing/stats'),
};

export default billingAPI;
