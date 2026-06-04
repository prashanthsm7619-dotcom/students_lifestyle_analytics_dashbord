// src/services/notificationService.js
import api from './api'

export const notificationService = {
  async getAll(page = 1) {
    return api.get('/notifications', { params: { page } })
  },

  async markRead(id) {
    return api.patch(`/notifications/${id}/read`)
  },

  async markAllRead() {
    return api.post('/notifications/mark-all-read')
  },

  async delete(id) {
    return api.delete(`/notifications/${id}`)
  },

  async getPreferences() {
    return api.get('/notifications/preferences')
  },

  async updatePreferences(prefs) {
    return api.put('/notifications/preferences', prefs)
  },
}
