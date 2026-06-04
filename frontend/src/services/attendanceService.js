// src/services/attendanceService.js
import api from './api'

export const attendanceService = {
  /**
   * Get all attendance history grouped by subject
   */
  async getAttendanceHistory() {
    return api.get('/attendance')
  },

  /**
   * Mark attendance for a subject on a date
   * @param {Object} data - { subject, date, status, notes }
   */
  async markAttendance(data) {
    return api.post('/attendance/mark', data)
  },

  /**
   * Get attendance summary
   */
  async getAttendanceSummary() {
    return api.get('/attendance/summary')
  },

  /**
   * Update a specific attendance entry by ID
   * @param {number|string} id - The ID of the attendance record
   * @param {Object} data - { status, notes }
   */
  async updateAttendanceEntry(id, data) {
    return api.put(`/attendance/${id}`, data)
  },

  /**
   * Delete a specific attendance entry by ID
   * @param {number|string} id - The ID of the attendance record to delete
   */
  async deleteAttendanceEntry(id) {
    return api.delete(`/attendance/${id}`)
  }
}
