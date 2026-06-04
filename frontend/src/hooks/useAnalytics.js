// src/hooks/useAnalytics.js
import { useState, useEffect, useCallback } from 'react'
import { analyticsService } from '@services/analyticsService'

/**
 * Custom hook for fetching analytics data
 * @param {string} type - analytics type: 'sleep' | 'study' | 'fitness' | 'diet' | 'mood'
 * @param {string} range - date range: 'week' | 'month' | 'year'
 */
export function useAnalytics(type, range = 'week') {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const result = await analyticsService.get(type, range)
      setData(result)
    } catch (err) {
      setError(err.message || 'Failed to load analytics')
    } finally {
      setLoading(false)
    }
  }, [type, range])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  return { data, loading, error, refetch: fetchData }
}
