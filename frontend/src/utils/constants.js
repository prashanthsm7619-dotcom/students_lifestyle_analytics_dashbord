// src/utils/constants.js

export const APP_NAME = 'StudentsLifeDash'

export const MOOD_OPTIONS = [
  { value: 1, label: 'Very Bad', emoji: '😞' },
  { value: 2, label: 'Bad', emoji: '😟' },
  { value: 3, label: 'Poor', emoji: '🙁' },
  { value: 4, label: 'Below Average', emoji: '😐' },
  { value: 5, label: 'Neutral', emoji: '😑' },
  { value: 6, label: 'Okay', emoji: '🙂' },
  { value: 7, label: 'Good', emoji: '😊' },
  { value: 8, label: 'Great', emoji: '😀' },
  { value: 9, label: 'Excellent', emoji: '😄' },
  { value: 10, label: 'Amazing', emoji: '🤩' },
]

export const STRESS_LEVELS = [
  { value: 1, label: 'Very Low' },
  { value: 2, label: 'Low' },
  { value: 3, label: 'Moderate' },
  { value: 4, label: 'High' },
  { value: 5, label: 'Extreme' },
]

export const SLEEP_QUALITY_OPTIONS = [
  { value: 'excellent', label: 'Excellent' },
  { value: 'good', label: 'Good' },
  { value: 'fair', label: 'Fair' },
  { value: 'poor', label: 'Poor' },
]

export const DATE_RANGES = [
  { value: 'week', label: 'Last 7 Days' },
  { value: 'month', label: 'Last 30 Days' },
  { value: 'quarter', label: 'Last 3 Months' },
  { value: 'year', label: 'Last Year' },
]

export const EXERCISE_TYPES = [
  'Running', 'Walking', 'Cycling', 'Swimming', 'Yoga',
  'Weight Training', 'HIIT', 'Meditation', 'Sports', 'Other',
]

export const GOAL_PRIORITIES = [
  { value: 'low', label: 'Low', color: 'text-green-400' },
  { value: 'medium', label: 'Medium', color: 'text-yellow-400' },
  { value: 'high', label: 'High', color: 'text-orange-400' },
  { value: 'critical', label: 'Critical', color: 'text-red-400' },
]

export const GOAL_CATEGORIES = [
  'Study', 'Fitness', 'Sleep', 'Diet', 'Mental Health',
  'Social', 'Academic', 'Personal Development', 'Other',
]

export const CHART_COLORS = {
  blue: '#6170f3',
  cyan: '#22d3ee',
  purple: '#a855f7',
  pink: '#ec4899',
  green: '#22c55e',
  orange: '#f97316',
  yellow: '#eab308',
}

export const NAV_ITEMS = [
  { path: '/dashboard', label: 'Dashboard', icon: 'LayoutDashboard' },
  { path: '/analytics', label: 'Analytics', icon: 'BarChart3' },
  { path: '/sleep', label: 'Sleep', icon: 'Moon' },
  { path: '/fitness', label: 'Fitness', icon: 'Dumbbell' },
  { path: '/diet', label: 'Diet', icon: 'Apple' },
  { path: '/screen-time', label: 'Screen Time', icon: 'Monitor' },
  { path: '/attendance', label: 'Attendance', icon: 'CalendarCheck' },
  { path: '/goals', label: 'Goals', icon: 'Target' },
  { path: '/ai-insights', label: 'AI Insights', icon: 'Brain' },
  { path: '/notifications', label: 'Notifications', icon: 'Bell' },
  { path: '/settings', label: 'Settings', icon: 'Settings' },
]

export const WATER_GOAL_ML = 2500
export const STEPS_GOAL = 10000
export const SLEEP_GOAL_HOURS = 8
export const STUDY_GOAL_HOURS = 6
export const CALORIES_GOAL = 2200

export const XP_ACTIONS = {
  LOG_LIFESTYLE: 10,
  COMPLETE_GOAL: 50,
  PERFECT_SLEEP: 25,
  WORKOUT: 30,
  STUDY_STREAK: 20,
}
