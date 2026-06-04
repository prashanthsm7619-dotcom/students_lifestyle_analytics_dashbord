// src/services/timetableService.js
import api from './api'

export const timetableService = {
  // Subjects
  async getSubjects() {
    return api.get('/timetable/subjects')
  },
  async createSubject(data) {
    return api.post('/timetable/subjects', data)
  },
  async deleteSubject(id) {
    return api.delete(`/timetable/subjects/${id}`)
  },

  // Timetable
  async getTimetable() {
    return api.get('/timetable')
  },
  async createEntry(data) {
    return api.post('/timetable', data)
  },
  async deleteEntry(id) {
    return api.delete(`/timetable/${id}`)
  }
}
