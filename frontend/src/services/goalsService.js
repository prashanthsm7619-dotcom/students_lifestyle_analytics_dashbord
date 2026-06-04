// src/services/goalsService.js
import api from './api'

export const goalsService = {
  /**
   * Get all goals for the student
   */
  async get() {
    return api.get('/goals')
  },

  /**
   * Create a new goal
   */
  async create(data) {
    return api.post('/goals', data)
  },

  /**
   * Update an existing goal
   */
  async update(id, data) {
    return api.put(`/goals/${id}`, data)
  },

  /**
   * Delete a goal
   */
  async delete(id) {
    return api.delete(`/goals/${id}`)
  },

  /**
   * Toggle a goal completion state
   */
  async complete(id) {
    return api.patch(`/goals/${id}/complete`)
  },

  /**
   * Update goal progress
   */
  async updateProgress(id, progress) {
    return api.patch(`/goals/${id}/progress`, { progress })
  },
}
