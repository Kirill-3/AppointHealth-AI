import { useEffect, useState } from 'react'

const API_BASE = 'http://localhost:8000'

export function useGeneralAnalytics({ days = 'all', offsetDays = 0, enabled = true } = {}) {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(Boolean(enabled))
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!enabled) return

    const controller = new AbortController()
    setLoading(true)
    setError(null)

    const qs = new URLSearchParams()
    qs.set('days', String(days))
    if (offsetDays) qs.set('offset_days', String(offsetDays))

    fetch(`${API_BASE}/api/analytics/general/stats/?${qs.toString()}`, {
      credentials: 'include',
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load analytics')
        return res.json()
      })
      .then((data) => {
        setStats(data)
        setLoading(false)
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        setError(err.message)
        setLoading(false)
      })

    return () => controller.abort()
  }, [days, offsetDays, enabled])

  return { stats, loading, error }
}