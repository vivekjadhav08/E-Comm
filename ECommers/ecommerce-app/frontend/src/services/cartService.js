import api from './api';

export const cartService = {
  getCart: (userId) => api.get(`/cart/user/${userId}`),
  addToCart: (userId, productId, quantity) =>
    api.post(`/cart/user/${userId}/add`, { productId, quantity }),
  updateItem: (userId, productId, quantity) =>
    api.post(`/cart/user/${userId}/update`, { productId, quantity }),
  removeItem: (userId, productId) =>
    api.post(`/cart/user/${userId}/remove/${productId}`),
  clearCart: (userId) => api.post(`/cart/user/${userId}/clear`),
};
