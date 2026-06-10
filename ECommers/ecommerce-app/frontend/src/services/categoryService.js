import api from './api';

export const categoryService = {
  getAll: () => api.get('/category'),
  getById: (id) => api.get(`/category/${id}`),
  create: (data) => api.post('/category', data),
  update: (id, data) => api.post(`/category/update/${id}`, data),
  remove: (id) => api.post(`/category/delete/${id}`),
  getAllAdmin: () => api.get('/category/all'),
};
