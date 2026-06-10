import api from './api'

export const productService = {
  // Get all products
  getAll: async () => {
    const response = await api.get('/product')
    return response.data // should be the array
  },

  // Get product by ID
  getById: async (id) => {
    const response = await api.get(`/product/${id}`)
    return response.data
  },

  // Get products by category
  getProductsByCategory: async (categoryId) => {
    const response = await api.get(`/product/category/${categoryId}`)
    return response.data
  },

  // Search products
  search: async (query) => {
    const response = await api.get(`/product/search?q=${encodeURIComponent(query)}`)
    return response.data
  },

  // Search products with optional category filter
  searchByCategory: async (query, categoryId) => {
    let url = '/product/search-by-category?';
    if (query) url += `q=${encodeURIComponent(query)}&`;
    if (categoryId) url += `categoryId=${categoryId}`;
    const response = await api.get(url);
    return response.data;
  },

  // Get featured products
  getFeaturedProducts: async () => {
    const response = await api.get('/product/featured')
    return response.data
  },

  // Get discounted products
  getDiscountedProducts: async () => {
    const response = await api.get('/product/discounted')
    return response.data
  },

  // Create product (Admin only)
  create: (data) => api.post('/product', data),

  // Update product (Admin only)
  update: (id, data) => api.post(`/product/update/${id}`, data),

  // Delete product (Admin only)
  remove: (id) => api.post(`/product/delete/${id}`),
} 