// src/services/analyticsService.js
import api from './api'

export const analyticsService = {
  /**
   * Get analytics data by type and range
   */
  async get(type, range = 'week') {
    return api.get(`/analytics/${type}`, { params: { range } })
  },

  /**
   * Get dashboard summary (all metrics combined)
   */
  async getDashboardSummary() {
    return api.get('/dashboard/summary')
  },

  /**
   * Get sleep analytics
   */
  async getSleep(range = 'week') {
    return api.get('/analytics/sleep', { params: { range } })
  },

  /**
   * Get study analytics
   */
  async getStudy(range = 'week') {
    return api.get('/analytics/study', { params: { range } })
  },

  /**
   * Get fitness analytics
   */
  async getFitness(range = 'week') {
    return api.get('/analytics/fitness', { params: { range } })
  },

  /**
   * Get diet/nutrition analytics
   */
  async getDiet(range = 'week') {
    return api.get('/analytics/diet', { params: { range } })
  },

  /**
   * Get mood analytics
   */
  async getMood(range = 'week') {
    return api.get('/analytics/mood', { params: { range } })
  },

  /**
   * Get screen time analytics
   */
  async getScreenTime(range = 'week') {
    return api.get('/analytics/screen-time', { params: { range } })
  },

  /**
   * Get academic performance analytics
   */
  async getAcademic(range = 'month') {
    return api.get('/analytics/academic', { params: { range } })
  },

  /**
   * Log new lifestyle data entry
   */
  async logLifestyle(data) {
    return api.post('/lifestyle/log', data)
  },

  /**
   * Get weekly report
   */
  async getWeeklyReport() {
    return api.get('/analytics/weekly-report')
  },

  /**
   * Export analytics as PDF
   */
  async exportPDF(range = 'month') {
    return api.get('/analytics/export-pdf', {
      params: { range },
      responseType: 'blob',
    })
  },
}
