import api from './api';

export const orderService = {
  getAll: (page = 1, pageSize = 20) => api.get(`/order?page=${page}&pageSize=${pageSize}`),
  getAllForStats: () => api.get('/order?page=1&pageSize=1000'), // Get all orders for dashboard stats
  getById: (id) => api.get(`/order/${id}`),
  getUserOrders: (userId) => api.get(`/order/user/${userId}`),
  createOrder: (userId, data) => api.post(`/order/user/${userId}`, data),
  updateStatus: (orderId, status) => api.post(`/order/${orderId}/status`, { Status: status }),
  remove: (userId, orderId) => api.post(`/order/user/${userId}/${orderId}/cancel`),
  deleteAdmin: (orderId) => api.post(`/order/delete/${orderId}`),
  placeOrder: ({ userId, shippingAddress, phoneNumber, notes, orderItems }) =>
    api.post(`/order/user/${userId}`, { shippingAddress, phoneNumber, notes, orderItems }),
};
