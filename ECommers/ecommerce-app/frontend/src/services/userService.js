import api from './api';

export const userService = {
  getAll: async (page = 1, pageSize = 20) => {
    const response = await api.get(`/user?page=${page}&pageSize=${pageSize}`);
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/user/${id}`)
    return response.data
  },
  update: async (id, data) => {
    const response = await api.post(`/user/update/${id}`, data)
    return response.data
  },
  updatePassword: async (id, data) => {
    const response = await api.post(`/user/update-password/${id}`, data)
    return response.data
  },
  deleteAccount: async (id, data) => {
    const response = await api.post(`/user/delete-account/${id}`, data)
    return response.data
  },
  remove: async (id, data) => {
    const response = await api.post(`/user/delete-account/${id}`, data)
    return response.data
  },
  // For admin delete (no body)
  adminRemove: async (id) => {
    const response = await api.post(`/user/delete/${id}`);
    return response.data;
  },
  setActive: async (id, isActive) => {
    // isActive should be a boolean (true/false)
    const response = await api.post(`/user/set-active/${id}`, isActive, {
      headers: { 'Content-Type': 'application/json' }
    });
    return response.data;
  },
};
