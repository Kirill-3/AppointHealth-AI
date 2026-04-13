import { useEffect, useState } from 'react'
import useActiveClinicId from './useActiveClinicId'

const API_BASE = 'http://localhost:8000'

/**
 * Hook to fetch general analytics stats for a clinic over a time window.
 *
 * Supports comparing two windows by using `offsetDays`:
 * - `{ days: 1, offsetDays: 0 }` => last 24 hours
 * - `{ days: 1, offsetDays: 1 }` => 24–48 hours ago
 *
 * Notes:
 * - When `days === 'all'`, the backend returns lifetime/all-time stats and `offsetDays` is ignored.
 * - Uses `credentials: 'include'` so the session cookie is sent.
 * - Cancels the request on unmount/param change via `AbortController`.
 *
 * @param {Object} [params]
 * @param {number|'all'} [params.days='all'] Window size in days, or `'all'` for all-time.
 * @param {number} [params.offsetDays=0] Shifts the window back by N days (requires backend support).
 * @param {boolean} [params.enabled=true] When false, the hook will not fetch.
 * @returns {{stats: any, loading: boolean, error: (string|null)}} Hook state.
 */
export function useGeneralAnalytics({ days = 'all', offsetDays = 0, enabled = true } = {}) {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(Boolean(enabled))
  const [error, setError] = useState(null)
  const activeClinicId = useActiveClinicId()

  useEffect(() => {
    if (!enabled) return

    const controller = new AbortController()
    setLoading(true)
    setError(null)

    const qs = new URLSearchParams()
    qs.set('days', String(days))
    if (offsetDays) qs.set('offset_days', String(offsetDays))
    if (activeClinicId) qs.set('clinic_id', String(activeClinicId))

    fetch(`${API_BASE}/api/analytics/general/stats/?${qs.toString()}`, {
      credentials: 'include',
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) {
          let details = ''
          try {
            const body = await res.json()
            if (body?.error) details = `: ${body.error}`
          } catch {
          }
          throw new Error(`Failed to load analytics (${res.status})${details}`)
        }
        return res.json()
      })
      .then((data) => {
        setStats(data)
        setLoading(false)
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        setError(err.message || 'Failed to load analytics')
        setLoading(false)
      })

    return () => controller.abort()
  }, [days, offsetDays, enabled, activeClinicId])

  return { stats, loading, error }
}