// src/services/authService.js
import api from './api'

export const authService = {
  /**
   * Register a new student account
   */
  async register(data) {
    return api.post('/auth/register', {
      name: data.name,
      email: data.email,
      password: data.password,
      password_confirmation: data.passwordConfirm,
      college: data.college,
      course: data.course,
      year: data.year,
    })
  },

  /**
   * Login with email and password
   */
  async login(credentials) {
    return api.post('/auth/login', {
      email: credentials.email,
      password: credentials.password,
    })
  },

  /**
   * Get current authenticated user profile
   */
  async getProfile() {
    return api.get('/auth/profile')
  },

  /**
   * Update user profile
   */
  async updateProfile(data) {
    return api.put('/auth/profile', data)
  },

  /**
   * Logout - invalidate token
   */
  async logout() {
    return api.post('/auth/logout')
  },

  /**
   * Request password reset email
   */
  async forgotPassword(email) {
    return api.post('/auth/forgot-password', { email })
  },

  /**
   * Reset password with token
   */
  async resetPassword(data) {
    return api.post('/auth/reset-password', data)
  },

  /**
   * Change current password
   */
  async changePassword(data) {
    return api.post('/auth/change-password', data)
  },
}
