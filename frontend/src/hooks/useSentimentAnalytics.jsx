import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { API_BASE } from '../utils/sentimentUtils'

/**
 * @typedef {Object} SemanticAnalyticsMeta
 * @property {number} days
 * @property {('customer'|'staff'|'ai'|'all')} sender
 * @property {number} max_messages
 * @property {string} model
 * @property {number} conversation_count
 */

/**
 * @typedef {Object} Distribution
 * @property {number} positive
 * @property {number} neutral
 * @property {number} negative
 */

/**
 * @typedef {Object} SentimentOverTimePoint
 * @property {string} day ISO date string (YYYY-MM-DD)
 * @property {number} avg_sentiment
 */

/**
 * @typedef {Object} SentimentByStatusRow
 * @property {string} status
 * @property {number} avg_sentiment
 * @property {number} conversation_count
 */

/**
 * @typedef {Object} ConversationSummary
 * @property {string} conversation_id
 * @property {string} [customer_name]
 * @property {string} [status]
 * @property {string} [last_message_datetime]
 * @property {number} avg_sentiment
 * @property {number} message_count
 */

/**
 * @typedef {Object} SemanticAnalyticsResponse
 * @property {SemanticAnalyticsMeta} meta
 * @property {string} computed_at
 * @property {Distribution} distribution
 * @property {SentimentOverTimePoint[]} sentiment_over_time
 * @property {SentimentByStatusRow[]} sentiment_by_status
 * @property {ConversationSummary[]} most_negative
 * @property {ConversationSummary[]} most_positive
 */

/**
 * Hook for loading semantic/sentiment analytics.
 *
 * Manages:
 * - filter state: `days`, `sender`
 * - request state: `data`, `loading`, `error`
 * - refresh: `fetchAnalytics(method)` (GET or POST)
 *
 * Note: `credentials: 'include'` is used so cookie-based auth works.
 *
 * @returns {{
 *  days: (number|null),
 *  setDays: (v: (number|null)) => void,
 *  sender: ('customer'|'staff'|'ai'|'all'),
 *  setSender: (v: string) => void,
 *  data: (SemanticAnalyticsResponse|null),
 *  loading: boolean,
 *  error: (string|null),
 *  fetchAnalytics: (method?: 'GET'|'POST') => Promise<void>
 * }}
 */
export function useSentimentAnalytics() {
  /**
   * Day window to query. Nullable so the UI numeric input can be cleared while editing.
   * If null, the query will fall back to 14.
   */
  const [days, setDays] = useState(14)

  /** Which sender's messages to include in the analysis. */
  const [sender, setSender] = useState('customer')

  const [searchParams, setSearchParams] = useSearchParams()
  const [clinicId, setClinicIdState] = useState(searchParams.get('clinic_id') || '')
  const [isAdmin, setIsAdmin] = useState(null) 

  /** @type {[SemanticAnalyticsResponse|null, Function]} */
  const [data, setData] = useState(null)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const abortRef = useRef(null)
  const debounceRef = useRef(null)
  const lastAutoFetchQueryRef = useRef(null)

  useEffect(() => {
    const clinicIdFromUrl = searchParams.get('clinic_id') || ''
    setClinicIdState(clinicIdFromUrl)
  }, [searchParams])

  const setClinicId = useCallback((nextClinicId) => {
    setClinicIdState(nextClinicId)

    const nextParams = new URLSearchParams(searchParams)

    if (nextClinicId) {
      nextParams.set('clinic_id', nextClinicId)
    } else {
      nextParams.delete('clinic_id')
    }

    setSearchParams(nextParams)
  }, [searchParams, setSearchParams])

          const query = useMemo(() => {
    const params = new URLSearchParams({
      days: String(days ?? 14),
      sender,
    })

    return params.toString()
  }, [days, sender])

  const queryWithClinic = useMemo(() => {
    if (isAdmin !== true || !clinicId) return query

    const params = new URLSearchParams(query)
    params.set('clinic_id', clinicId)
    return params.toString()
  }, [query, clinicId, isAdmin])
  const fetchAnalytics = useCallback(
    /**
     * Fetch sentiment analytics data.
     *
     * - GET: reads cached/current analytics
     * - POST: forces refresh/recompute (backend dependent)
     *
     * @param {'GET'|'POST'} [method='GET']
     * @returns {Promise<void>}
     */

    
    async (method = 'GET') => {
      if (abortRef.current) abortRef.current.abort()
      abortRef.current = new AbortController()
      setLoading(true)
      setError(null)

      try {
        const url =
          method === 'POST'
            ? `${API_BASE}/api/analytics/sentiment/refresh/?${queryWithClinic}`
            : `${API_BASE}/api/analytics/sentiment/?${queryWithClinic}`

        const res = await fetch(url, {
          method,
          credentials: 'include',
          signal: abortRef.current.signal,
        })
        const body = await res.json().catch(() => ({}))

        if (!res.ok) throw new Error(body?.error || 'Failed to load sentiment analytics')

        const nextIsAdmin = body?.meta?.is_admin === true
        setIsAdmin(nextIsAdmin)

        if (nextIsAdmin === false && clinicId) setClinicId('')

        setData(body)
      } catch (e) {
  if (e?.name === 'AbortError') return
  setError(e?.message || 'Failed to load sentiment analytics')
} finally {
  setLoading(false)
}
},
[queryWithClinic, clinicId, setClinicId])

useEffect(() => {
  // Only auto-fetch when the base query (days+sender) actually changes.
  if (lastAutoFetchQueryRef.current === query) return
  lastAutoFetchQueryRef.current = query

  if (debounceRef.current) clearTimeout(debounceRef.current)

  debounceRef.current = setTimeout(() => {
    fetchAnalytics('GET')
  }, 350)

  return () => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
  }
}, [query, fetchAnalytics])
   return {
    days,
    setDays,
    sender,
    setSender,
    clinicId,
    setClinicId,
    data,
    loading,
    error,
    fetchAnalytics,
  }
}