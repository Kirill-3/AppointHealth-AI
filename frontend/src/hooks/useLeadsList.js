import { useEffect, useMemo, useState } from 'react'
import { fetchLeads } from '../api/leadsApi'
import useActiveClinicId from './useActiveClinicId'

/**
 * Fetches and returns the clinic's leads list.
 *
 * - Automatically loads on mount (when `enabled` is true).
 * - Sorts leads by `preferred_contact_datetime` ascending (null/invalid dates last).
 * - If the API returns 401, calls `logout()` (if provided).
 *
 * @param {Object} [params]
 * @param {() => (void|Promise<void>)} [params.logout] Callback invoked on 401 responses.
 * @param {boolean} [params.enabled=true] When false, the hook will not fetch.
 * @returns {{leads: Array<any>, loading: boolean, error: (string|null)}} Hook state.
 */
export function useLeadsList({ logout, enabled = true } = {}) {
  const [leads, setLeads] = useState([])
  const [loading, setLoading] = useState(Boolean(enabled))
  const [error, setError] = useState(null)

  const activeClinicId = useActiveClinicId()

  useEffect(() => {
    if (!enabled) return

    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)

      try {
        const data = await fetchLeads(activeClinicId)
        if (cancelled) return
        setLeads(Array.isArray(data) ? data : [])
      } catch (err) {
        if (cancelled) return
        if (err?.status === 401) {
          await logout?.()
          return
        }
        setError(err?.message || 'Unable to load leads.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [logout, enabled, activeClinicId])

  const sortedLeads = useMemo(() => {
    const arr = [...leads]
    arr.sort((a, b) => {
      const aT = a.preferred_contact_datetime ? new Date(a.preferred_contact_datetime).getTime() : Infinity
      const bT = b.preferred_contact_datetime ? new Date(b.preferred_contact_datetime).getTime() : Infinity
      return aT - bT
    })
    return arr
  }, [leads])

  return { leads: sortedLeads, loading, error }
}