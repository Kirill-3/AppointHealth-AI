import { useEffect, useState } from 'react'

const API_BASE = 'http://localhost:8000'

export function useGeneralAnalytics({ days = 'all', enabled = true } = {}) {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(Boolean(enabled))
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!enabled) return

    const controller = new AbortController()
    setLoading(true)
    setError(null)

    fetch(`${API_BASE}/api/analytics/general/stats/?days=${days}`, {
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
        console.error(err)
        setError(err.message)
        setLoading(false)
      })

    return () => controller.abort()
  }, [days, enabled])

  return { stats, loading, error }
}