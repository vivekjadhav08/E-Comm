import api from './api'

export const authService = {
  // Login
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials)
    return response.data.data
  },

  // Register
  register: async (userData) => {
    const response = await api.post('/auth/register', userData)
    return response.data.data
  },

  // Forgot Password
  forgotPassword: async (email) => {
    const response = await api.post('/auth/forgot-password', { email })
    return response.data
  },

  // Verify OTP
  verifyOtp: async (email, otp) => {
    const response = await api.post('/auth/verify-otp', { email, otp })
    return response.data
  },

  // Reset Password
  resetPassword: async (email, otp, newPassword, confirmPassword) => {
    const response = await api.post('/auth/reset-password', { 
      email, 
      otp, 
      newPassword, 
      confirmPassword 
    })
    return response.data
  },

  // Validate token
  validateToken: async (token) => {
    const response = await api.post('/auth/validate-token', token)
    return response.data.data
  },

  // Refresh token
  refreshToken: async (refreshToken) => {
    const response = await api.post('/auth/refresh-token', refreshToken)
    return response.data.data
  },

  // Logout (client-side)
  logout: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    localStorage.removeItem('refreshToken')
  },

  // Get current user from localStorage
  getCurrentUser: () => {
    const user = localStorage.getItem('user')
    return user ? JSON.parse(user) : null
  },

  // Get token from localStorage
  getToken: () => {
    return localStorage.getItem('token')
  },

  // Check if user is authenticated
  isAuthenticated: () => {
    return !!localStorage.getItem('token')
  },
} 