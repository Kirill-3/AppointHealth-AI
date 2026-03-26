import { useCallback, useEffect, useMemo, useState } from 'react'
import { API_BASE } from './sentimentUtils'

export function useSentimentAnalytics() {
  const [days, setDays] = useState(14)
  const [sender, setSender] = useState('customer')

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const query = useMemo(() => {
    const params = new URLSearchParams({
      days: String(days),
      sender,
    })
    return params.toString()
  }, [days, sender])

  const fetchAnalytics = useCallback(
    async (method) => {
      setLoading(true)
      setError(null)
      try {
        const url =
          method === 'POST'
            ? `${API_BASE}/api/analytics/sentiment/refresh/?${query}`
            : `${API_BASE}/api/analytics/sentiment/?${query}`

        const res = await fetch(url, { method, credentials: 'include' })
        const body = await res.json().catch(() => ({}))
        if (!res.ok) throw new Error(body?.error || 'Failed to load sentiment analytics')
        setData(body)
      } catch (e) {
        setError(e?.message || 'Failed to load sentiment analytics')
      } finally {
        setLoading(false)
      }
    },
    [query]
  )

  useEffect(() => {
    fetchAnalytics('GET')
  }, [fetchAnalytics])

  return {
    days,
    setDays,
    sender,
    setSender,
    data,
    loading,
    error,
    fetchAnalytics,
  }
}