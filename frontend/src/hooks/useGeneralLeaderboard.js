import { useEffect, useMemo, useState } from 'react'
import { API_BASE } from '../utils/sentimentUtils'

/**
 * @typedef {Object} LeaderboardRow
 * @property {string} clinic_id
 * @property {string} clinic_name
 * @property {number} total_conversations
 * @property {number} total_appointments
 * @property {number} total_revenue
 * @property {number} converted_conversations
 * @property {number} conversion_rate
 */

/**
 * Hook to fetch cross-clinic leaderboard for admins.
 *
 * @param {{days?: number, offsetDays?: number, enabled?: boolean}} params
 * @returns {{rows: LeaderboardRow[], loading: boolean, error: (string|null)}}
 */
export function useGeneralLeaderboard({ days = 1, offsetDays = 0, enabled = true } = {}) {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(Boolean(enabled))
  const [error, setError] = useState(null)

  const query = useMemo(() => {
    const qs = new URLSearchParams()
    qs.set('days', String(days))
    if (offsetDays) qs.set('offset_days', String(offsetDays))
    return qs.toString()
  }, [days, offsetDays])

  useEffect(() => {
    if (!enabled) {
      setRows([])
      setLoading(false)
      setError(null)
      return
    }

    const controller = new AbortController()
    setLoading(true)
    setError(null)

    fetch(`${API_BASE}/api/analytics/general/leaderboard/?${query}`, {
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
          throw new Error(`Failed to load leaderboard (${res.status})${details}`)
        }
        return res.json()
      })
      .then((data) => {
        const list = Array.isArray(data?.rows) ? data.rows : []
        setRows(list)
        setLoading(false)
      })
      .catch((err) => {
        if (err?.name === 'AbortError') return
        setError(err?.message || 'Failed to load leaderboard')
        setLoading(false)
      })

    return () => controller.abort()
  }, [enabled, query])

  return { rows, loading, error }
}
