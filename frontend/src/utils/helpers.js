// src/utils/helpers.js
import { format, formatDistance, parseISO, isToday, isYesterday } from 'date-fns'

/**
 * Format a date string to readable format
 */
export function formatDate(date, pattern = 'MMM d, yyyy') {
  if (!date) return '—'
  const parsed = typeof date === 'string' ? parseISO(date) : date
  return format(parsed, pattern)
}

/**
 * Get relative time (e.g., "2 hours ago")
 */
export function timeAgo(date) {
  if (!date) return ''
  const parsed = typeof date === 'string' ? parseISO(date) : date
  if (isToday(parsed)) return `Today at ${format(parsed, 'HH:mm')}`
  if (isYesterday(parsed)) return `Yesterday at ${format(parsed, 'HH:mm')}`
  return formatDistance(parsed, new Date(), { addSuffix: true })
}

/**
 * Format minutes to hours and minutes string
 * e.g., 90 → "1h 30m"
 */
export function formatDuration(minutes) {
  if (!minutes && minutes !== 0) return '—'
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m}m`
  if (m === 0) return `${h}h`
  return `${h}h ${m}m`
}

/**
 * Get mood emoji from score (1-10)
 */
export function getMoodEmoji(score) {
  if (score >= 9) return '😄'
  if (score >= 7) return '😊'
  if (score >= 5) return '😐'
  if (score >= 3) return '😟'
  return '😞'
}

/**
 * Get mood label from score (1-10)
 */
export function getMoodLabel(score) {
  if (score >= 9) return 'Excellent'
  if (score >= 7) return 'Good'
  if (score >= 5) return 'Neutral'
  if (score >= 3) return 'Low'
  return 'Very Low'
}

/**
 * Convert sleep hours to quality label
 */
export function getSleepQuality(hours) {
  if (hours >= 8) return { label: 'Optimal', color: 'text-green-400' }
  if (hours >= 7) return { label: 'Good', color: 'text-blue-400' }
  if (hours >= 6) return { label: 'Fair', color: 'text-yellow-400' }
  return { label: 'Poor', color: 'text-red-400' }
}

/**
 * Calculate percentage change
 */
export function percentChange(current, previous) {
  if (!previous || previous === 0) return 0
  return ((current - previous) / previous * 100).toFixed(1)
}

/**
 * Clamp a value between min and max
 */
export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}

/**
 * Format large numbers with K/M suffix
 */
export function formatNumber(num) {
  if (!num && num !== 0) return '0'
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`
  return num.toString()
}

/**
 * Generate gradient color for charts based on index
 */
export function getChartColor(index) {
  const colors = [
    '#6170f3', '#22d3ee', '#a855f7', '#ec4899',
    '#22c55e', '#f97316', '#eab308', '#06b6d4',
  ]
  return colors[index % colors.length]
}

/**
 * Truncate text to n characters
 */
export function truncate(text, n = 80) {
  if (!text) return ''
  return text.length > n ? text.slice(0, n) + '…' : text
}

/**
 * Deep merge two objects
 */
export function deepMerge(target, source) {
  const output = { ...target }
  if (isObject(target) && isObject(source)) {
    Object.keys(source).forEach(key => {
      if (isObject(source[key])) {
        if (!(key in target)) {
          output[key] = source[key]
        } else {
          output[key] = deepMerge(target[key], source[key])
        }
      } else {
        output[key] = source[key]
      }
    })
  }
  return output
}

function isObject(item) {
  return item && typeof item === 'object' && !Array.isArray(item)
}

/**
 * Generate week labels for charts
 */
export function getWeekLabels() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  return days
}

/**
 * Get color class for burnout risk
 */
export function getBurnoutColor(risk) {
  if (risk === 'low') return 'text-green-400'
  if (risk === 'medium') return 'text-yellow-400'
  if (risk === 'high') return 'text-orange-400'
  if (risk === 'critical') return 'text-red-400'
  return 'text-white/50'
}
