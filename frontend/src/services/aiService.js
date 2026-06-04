// src/services/aiService.js
import api from './api'

export const aiService = {
  /**
   * Get personalized AI insights for the student
   */
  async getInsights() {
    return api.get('/ai/insights')
  },

  /**
   * Get AI study recommendations
   */
  async getStudyRecommendations() {
    return api.get('/ai/recommendations/study')
  },

  /**
   * Get personalized timetable from AI
   */
  async generateTimetable(preferences) {
    return api.post('/ai/timetable/generate', preferences)
  },

  /**
   * Get burnout risk assessment
   */
  async getBurnoutRisk() {
    return api.get('/ai/burnout-risk')
  },

  /**
   * Get academic performance prediction
   */
  async getPerformancePrediction() {
    return api.get('/ai/performance-prediction')
  },

  /**
   * Get diet recommendations from AI
   */
  async getDietRecommendations() {
    return api.get('/ai/recommendations/diet')
  },

  /**
   * Get sleep pattern analysis
   */
  async getSleepAnalysis() {
    return api.get('/ai/sleep-analysis')
  },

  /**
   * Get smart goal suggestions
   */
  async getGoalSuggestions() {
    return api.get('/ai/goal-suggestions')
  },

  /**
   * Send message to AI chatbot
   */
  async chat(message, history = [], uiContext = {}) {
    return api.post('/ai/chat', { message, history, ui_context: uiContext })
  },

  /**
   * Get productivity focus recommendations
   */
  async getFocusRecommendations() {
    return api.get('/ai/recommendations/focus')
  },
}
